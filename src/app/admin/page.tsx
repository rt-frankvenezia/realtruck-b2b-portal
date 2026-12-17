import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { InstallationKPIDashboard } from '@/components/shared/InstallationKPIDashboard'
import { INSTALLATIONS_ENABLED } from '@/lib/feature-flags'
import { getCurrentUser, getSalesAssignedCompanyIds } from '@/lib/auth'
import { FIXTURE_MAP } from '@/lib/mock/client'
import { COMPANY_STATUS_LABEL, COMPANY_STATUS_VARIANT, QUOTE_STATUS_LABEL, QUOTE_STATUS_VARIANT, formatDate } from '@/lib/status-labels'

const PANEL = 'overflow-hidden rounded border border-[#d5d5d5] bg-white'
const PANEL_HEADER = 'bg-[#1E1E1E] px-4 py-3'

const TIER_LABEL: Record<string, string> = {
  healthy: 'Healthy',
  needs_attention: 'Needs Attention',
  critical: 'Critical',
  inactive: 'Inactive',
}

const TIER_VARIANT: Record<string, 'success' | 'secondary' | 'destructive' | 'outline'> = {
  healthy: 'success',
  needs_attention: 'secondary',
  critical: 'destructive',
  inactive: 'outline',
}

const FLAG_LABEL: Record<string, string> = {
  sla_breach_critical: 'SLA breach (critical)',
  sla_breach_warning: 'SLA breach (warning)',
  quote_backlog_critical: 'Quote backlog (critical)',
  quote_backlog_warning: 'Quote backlog (warning)',
  orphaned_quotes: 'Orphaned quotes',
  no_location_admin: 'No active location admin',
  no_active_users: 'No active users',
  inactive_users: 'All users inactive 30+ days',
  company_suspended: 'Company suspended/closed',
}

function quoteDisplayNum(id: string): string {
  const n = parseInt(id.split('-').pop() ?? '0', 16)
  return `26-${71000 + (n % 1000)}`
}

function formatAge(createdAt: string): string {
  const hours = (Date.now() - new Date(createdAt).getTime()) / 3_600_000
  if (hours < 24) return `${Math.round(hours)}h ago`
  const days = Math.floor(hours / 24)
  if (days < 7) return `${days}d ago`
  return `${Math.floor(days / 7)}w ago`
}

const OPEN_QUOTE_STATUSES = new Set(['new', 'working', 'quote_sent'])

export default async function AdminDashboardPage() {
  const user = await getCurrentUser()
  const role = user?.profile.role ?? 'realtruck_admin'
  const isSalesRole = role === 'sales_manager' || role === 'sales_director'

  if (!isSalesRole) {
    // RT Admin — existing oversight page
    const supabase = await createClient()
    const [{ data: health }, { data: kpi }] = await Promise.all([
      supabase.rpc('admin_dealer_health'),
      INSTALLATIONS_ENABLED ? supabase.rpc('installation_kpi_metrics') : Promise.resolve({ data: null }),
    ])
    const metrics = kpi?.[0]

    const tierOrder = ['critical', 'needs_attention', 'inactive', 'healthy']
    const sorted = [...(health ?? [])].sort((a, b) => tierOrder.indexOf(a.health_tier) - tierOrder.indexOf(b.health_tier))

    return (
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="text-2xl font-semibold">Dealer Oversight</h1>
          <p className="text-muted-foreground">Health at a glance across every dealer company.</p>
        </div>

        {INSTALLATIONS_ENABLED && metrics && <InstallationKPIDashboard metrics={metrics} showPayouts showMacro />}

        <div>
          <h2 className="text-lg font-semibold">Quote & Response Health</h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
          {tierOrder.map((tier) => (
            <div key={tier} className={PANEL}>
              <div className={PANEL_HEADER}>
                <p className="text-sm text-white/70">{TIER_LABEL[tier]}</p>
                <h2 className="font-semibold text-white text-3xl">{sorted.filter((c) => c.health_tier === tier).length}</h2>
              </div>
            </div>
          ))}
        </div>

        <div className={PANEL}>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Company</TableHead>
                <TableHead>Health</TableHead>
                <TableHead>Open Quotes</TableHead>
                <TableHead>Aged Quotes</TableHead>
                <TableHead>SLA Compliance</TableHead>
                <TableHead>Active Users</TableHead>
                <TableHead>Flags</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sorted.map((company) => (
                <TableRow key={company.company_id}>
                  <TableCell>
                    <Link href={`/admin/companies/${company.company_id}`} className="font-medium hover:underline">
                      {company.company_name}
                    </Link>
                  </TableCell>
                  <TableCell>
                    <Badge variant={TIER_VARIANT[company.health_tier]}>{TIER_LABEL[company.health_tier]}</Badge>
                  </TableCell>
                  <TableCell>{company.open_quotes}</TableCell>
                  <TableCell>{company.aged_quotes}</TableCell>
                  <TableCell>{company.sla_compliance_pct}%</TableCell>
                  <TableCell>
                    {company.active_user_count} / {company.total_user_count}
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {(company.flags ?? []).map((flag: string) => (
                        <Badge key={flag} variant="outline" className="text-xs">
                          {FLAG_LABEL[flag] ?? flag}
                        </Badge>
                      ))}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    )
  }

  // Sales Manager / Sales Director dashboard
  const assignedCompanyIds = new Set(getSalesAssignedCompanyIds(user!.authId))

  const allCompanies = (FIXTURE_MAP['companies'] ?? []) as any[]
  const allLocations = (FIXTURE_MAP['locations'] ?? []) as any[]
  const allUsers = (FIXTURE_MAP['users'] ?? []) as any[]
  const allQuotes = (FIXTURE_MAP['quotes'] ?? []) as any[]
  const allRegistrations = (FIXTURE_MAP['warranty_registrations'] ?? []) as any[]

  const assignedCompanies = allCompanies.filter((c: any) => assignedCompanyIds.has(c.id))
  const activeCount = assignedCompanies.filter((c: any) => c.status === 'active').length

  const assignedQuotes = allQuotes.filter((q: any) => assignedCompanyIds.has(q.company_id))
  const openQuotes = assignedQuotes.filter((q: any) => OPEN_QUOTE_STATUSES.has(q.status))

  const assignedLocationIds = new Set(
    allLocations.filter((l: any) => assignedCompanyIds.has(l.company_id)).map((l: any) => l.id),
  )
  const assignedRegistrations = allRegistrations.filter((r: any) => assignedLocationIds.has(r.location_id))

  // Build per-company stats for the dealer table
  const locationCountByCompany = new Map<string, number>()
  const userCountByCompany = new Map<string, number>()
  const openQuotesByCompany = new Map<string, number>()
  for (const l of allLocations) {
    if (assignedCompanyIds.has(l.company_id)) {
      locationCountByCompany.set(l.company_id, (locationCountByCompany.get(l.company_id) ?? 0) + 1)
    }
  }
  for (const u of allUsers) {
    if (u.company_id && assignedCompanyIds.has(u.company_id)) {
      userCountByCompany.set(u.company_id, (userCountByCompany.get(u.company_id) ?? 0) + 1)
    }
  }
  for (const q of openQuotes) {
    openQuotesByCompany.set(q.company_id, (openQuotesByCompany.get(q.company_id) ?? 0) + 1)
  }

  const recentQuotes = [...assignedQuotes]
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, 5)

  const recentRegistrations = [...assignedRegistrations]
    .sort((a, b) => new Date(b.submitted_at).getTime() - new Date(a.submitted_at).getTime())
    .slice(0, 5)

  const companyMap = Object.fromEntries(allCompanies.map((c: any) => [c.id, c.name]))
  const locationMap = Object.fromEntries(allLocations.map((l: any) => [l.id, l]))

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold">Sales Dashboard</h1>
        <p className="text-muted-foreground">
          Welcome, {user!.profile.name}. Here&apos;s a snapshot of your assigned dealers.
        </p>
      </div>

      {/* KPI row */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className={PANEL}>
          <div className={PANEL_HEADER}>
            <p className="text-sm text-white/70">Assigned Dealers</p>
            <h2 className="text-3xl font-semibold text-white">{assignedCompanies.length}</h2>
          </div>
        </div>
        <div className={PANEL}>
          <div className={PANEL_HEADER}>
            <p className="text-sm text-white/70">Active Dealers</p>
            <h2 className="text-3xl font-semibold text-white">{activeCount}</h2>
          </div>
        </div>
        <div className={PANEL}>
          <div className={PANEL_HEADER}>
            <p className="text-sm text-white/70">Open Quotes</p>
            <h2 className="text-3xl font-semibold text-white">{openQuotes.length}</h2>
          </div>
        </div>
        <div className={PANEL}>
          <div className={PANEL_HEADER}>
            <p className="text-sm text-white/70">Warranty Registrations</p>
            <h2 className="text-3xl font-semibold text-white">{assignedRegistrations.length}</h2>
          </div>
        </div>
      </div>

      {/* Assigned Dealers table */}
      <div className={PANEL}>
        <div className={PANEL_HEADER}>
          <h2 className="font-semibold text-white">Assigned Dealers</h2>
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Company</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Locations</TableHead>
              <TableHead>Users</TableHead>
              <TableHead>Open Quotes</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {assignedCompanies.map((company: any) => (
              <TableRow key={company.id}>
                <TableCell>
                  <Link href={`/admin/companies/${company.id}`} className="font-medium hover:underline">
                    {company.name}
                  </Link>
                </TableCell>
                <TableCell>
                  <Badge variant={COMPANY_STATUS_VARIANT[company.status as keyof typeof COMPANY_STATUS_VARIANT]}>
                    {COMPANY_STATUS_LABEL[company.status as keyof typeof COMPANY_STATUS_LABEL] ?? company.status}
                  </Badge>
                </TableCell>
                <TableCell>{locationCountByCompany.get(company.id) ?? 0}</TableCell>
                <TableCell>{userCountByCompany.get(company.id) ?? 0}</TableCell>
                <TableCell>{openQuotesByCompany.get(company.id) ?? 0}</TableCell>
              </TableRow>
            ))}
            {assignedCompanies.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-muted-foreground">
                  No dealers assigned.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Recent Quotes */}
        <div className={PANEL}>
          <div className={PANEL_HEADER}>
            <h2 className="font-semibold text-white">Recent Quotes</h2>
          </div>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Quote</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Dealer</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Age</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recentQuotes.map((q: any) => (
                <TableRow key={q.id}>
                  <TableCell className="font-mono text-sm">{quoteDisplayNum(q.id)}</TableCell>
                  <TableCell>{q.customer_name}</TableCell>
                  <TableCell>{companyMap[q.company_id] ?? '—'}</TableCell>
                  <TableCell>
                    <Badge variant={QUOTE_STATUS_VARIANT[q.status as keyof typeof QUOTE_STATUS_VARIANT]}>
                      {QUOTE_STATUS_LABEL[q.status as keyof typeof QUOTE_STATUS_LABEL] ?? q.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground text-sm">{formatAge(q.created_at)}</TableCell>
                </TableRow>
              ))}
              {recentQuotes.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-muted-foreground">
                    No quotes yet.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>

        {/* Recent Warranty Registrations */}
        <div className={PANEL}>
          <div className={PANEL_HEADER}>
            <h2 className="font-semibold text-white">Recent Warranty Registrations</h2>
          </div>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>#</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Dealer</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Product</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recentRegistrations.map((r: any) => {
                const loc = locationMap[r.location_id]
                const companyId = loc?.company_id
                return (
                  <TableRow key={r.id}>
                    <TableCell className="font-mono text-sm">{r.submission_number}</TableCell>
                    <TableCell className="text-sm">{formatDate(r.submitted_at)}</TableCell>
                    <TableCell>{companyId ? (companyMap[companyId] ?? '—') : '—'}</TableCell>
                    <TableCell>{r.customer_first_name} {r.customer_last_name}</TableCell>
                    <TableCell className="text-sm">{r.product_brand} — {r.product_line}</TableCell>
                  </TableRow>
                )
              })}
              {recentRegistrations.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-muted-foreground">
                    No registrations yet.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  )
}
