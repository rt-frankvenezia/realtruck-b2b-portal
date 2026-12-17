import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getCurrentUser, getSalesAssignedCompanyIds } from '@/lib/auth'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

const PANEL = 'overflow-hidden rounded border border-[#d5d5d5] bg-white'
const PANEL_HEADER = 'bg-[#1E1E1E] px-4 py-3'
const PANEL_BODY = 'p-4'
import { CompanyStatusSelect } from '@/components/admin/CompanyStatusSelect'
import { LocationStatusSelect } from '@/components/admin/LocationStatusSelect'
import { LocationApprovalDialog } from '@/components/admin/LocationApprovalDialog'
import { CompanyCatalogSelect } from '@/components/admin/CompanyCatalogSelect'
import { CompanyPricingGroupSelect } from '@/components/admin/CompanyPricingGroupSelect'
import { CreateLocationDialog } from '@/components/admin/CreateLocationDialog'
import { CreateUserDialog } from '@/components/admin/CreateUserDialog'
import { NetSuiteIdForm } from '@/components/admin/NetSuiteIdForm'
import { InternalNotesCard } from '@/components/admin/InternalNotesCard'
import { DealerActivationPanel } from '@/components/admin/DealerActivationPanel'
import { USER_ROLE_LABEL, USER_STATUS_LABEL, USER_STATUS_VARIANT, formatDate } from '@/lib/status-labels'

export default async function AdminCompanyDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const user = await getCurrentUser()
  const role = user?.profile.role
  if (role === 'sales_manager' || role === 'sales_director') {
    const assigned = getSalesAssignedCompanyIds(user!.authId)
    if (!assigned.includes(id)) redirect('/admin/companies')
  }
  const supabase = await createClient()

  const [{ data: company }, { data: locations }, { data: users }, { data: catalogs }, { data: pricingGroups }] = await Promise.all([
    supabase.from('companies').select('*').eq('id', id).maybeSingle(),
    supabase.from('locations').select('*').eq('company_id', id).order('name'),
    supabase.from('users').select('*').eq('company_id', id).order('name'),
    supabase.from('catalogs').select('id, name, restriction_group_id').order('name'),
    supabase.from('pricing_groups').select('id, name, base_discount').order('name'),
  ])

  if (!company) notFound()

  const dealerAdmin = (users ?? []).find((u) => u.id === company.dealer_admin_id)
  const hasDealerAdmin = (users ?? []).some((u) => u.role === 'dealer_admin')

  const requirements = [
    { label: 'NetSuite Customer ID assigned', met: Boolean(company.netsuite_customer_id) },
    { label: 'Pricing Group assigned', met: Boolean(company.pricing_group_id) },
    { label: 'Catalog assigned', met: Boolean(company.catalog_id) },
    { label: 'At least 1 Location created', met: (locations ?? []).length > 0 },
    { label: 'At least 1 Dealer Admin user exists', met: hasDealerAdmin },
  ]

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-semibold">{company.name}</h1>
          <p className="text-muted-foreground">Code: {company.code}</p>
        </div>
        <CompanyStatusSelect companyId={company.id} status={company.status} />
      </div>

      {company.status === 'pending_provisioning' && <DealerActivationPanel companyId={company.id} requirements={requirements} />}

      <div className={PANEL}>
        <div className={PANEL_HEADER}>
          <h2 className="font-semibold text-white">Company Information</h2>
        </div>
        <div className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-3 p-4">
          <div>
            <p className="text-xs font-medium text-muted-foreground">Billing Address</p>
            <p>{[company.billing_address, company.billing_city, company.billing_state].filter(Boolean).join(', ') || '—'}</p>
          </div>
          <div>
            <p className="text-xs font-medium text-muted-foreground">A.R.E. Dealer</p>
            <p>{company.is_are_dealer ? 'Yes' : 'No'}</p>
          </div>
          <div>
            <p className="text-xs font-medium text-muted-foreground">Pricing Group</p>
            <CompanyPricingGroupSelect
              companyId={company.id}
              pricingGroupId={company.pricing_group_id}
              pricingGroups={pricingGroups ?? []}
            />
          </div>
          <div>
            <p className="text-xs font-medium text-muted-foreground">Catalog</p>
            <CompanyCatalogSelect
              companyId={company.id}
              catalogId={company.catalog_id}
              catalogs={catalogs ?? []}
            />
          </div>
          <div>
            <p className="text-xs font-medium text-muted-foreground">Salesforce Account ID</p>
            <p>{company.salesforce_account_id || '—'}</p>
            <p className="text-xs italic text-muted-foreground">Synced from Salesforce (read-only)</p>
          </div>
          <div>
            <p className="mb-2 text-xs font-medium text-muted-foreground">NetSuite Customer ID</p>
            <NetSuiteIdForm companyId={company.id} netsuiteCustomerId={company.netsuite_customer_id} />
            <p className="mt-1 text-xs italic text-muted-foreground">Required for activation</p>
          </div>
          <div>
            <p className="text-xs font-medium text-muted-foreground">Dealer Admin (Primary Contact)</p>
            {dealerAdmin ? (
              <>
                <p>{dealerAdmin.name}</p>
                <p className="text-xs text-muted-foreground">{dealerAdmin.email}</p>
              </>
            ) : (
              <p>—</p>
            )}
          </div>
          <div>
            <p className="text-xs font-medium text-muted-foreground">Created Date</p>
            <p>{formatDate(company.created_at)}</p>
          </div>
        </div>
      </div>

      <div className={PANEL}>
        <div className={PANEL_HEADER}>
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-white">Locations</h2>
            <CreateLocationDialog companyId={company.id} />
          </div>
        </div>
        <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Code</TableHead>
                <TableHead>City / State</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(locations ?? []).map((location) => (
                <TableRow key={location.id}>
                  <TableCell>
                    <Link href={`/dealer/locations/${location.id}`} className="font-medium hover:underline">
                      {location.name}
                    </Link>
                  </TableCell>
                  <TableCell>{location.code}</TableCell>
                  <TableCell>{[location.city, location.state].filter(Boolean).join(', ') || '—'}</TableCell>
                  <TableCell>
                    {location.status === 'pending_approval' ? (
                      <LocationApprovalDialog locationId={location.id} companyIsActive={company.status === 'active'} />
                    ) : (
                      <LocationStatusSelect locationId={location.id} status={location.status} />
                    )}
                  </TableCell>
                </TableRow>
              ))}
              {(locations ?? []).length === 0 && (
                <TableRow>
                  <TableCell colSpan={4} className="text-center text-muted-foreground">
                    No locations yet.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
      </div>

      <div className={PANEL}>
        <div className={PANEL_HEADER}>
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-white">Users</h2>
            <CreateUserDialog
              creatorRole="realtruck_admin"
              companies={[{ id: company.id, name: company.name }]}
              locations={(locations ?? []).map((l) => ({ id: l.id, name: l.name, company_id: l.company_id }))}
              defaultCompanyId={company.id}
            />
          </div>
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {(users ?? []).map((u) => (
              <TableRow key={u.id}>
                <TableCell>
                  <Link href={`/admin/users/${u.id}`} className="font-medium hover:underline">
                    {u.name}
                  </Link>
                </TableCell>
                <TableCell>{u.email}</TableCell>
                <TableCell>{USER_ROLE_LABEL[u.role]}</TableCell>
                <TableCell>
                  <Badge variant={USER_STATUS_VARIANT[u.status]}>{USER_STATUS_LABEL[u.status]}</Badge>
                </TableCell>
              </TableRow>
            ))}
            {(users ?? []).length === 0 && (
              <TableRow>
                <TableCell colSpan={4} className="text-center text-muted-foreground">
                  No users yet.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <InternalNotesCard table="companies" id={company.id} notes={company.internal_notes} />
    </div>
  )
}
