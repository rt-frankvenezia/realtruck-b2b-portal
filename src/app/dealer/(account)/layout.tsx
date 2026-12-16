import { redirect } from 'next/navigation'
import { Home, MessageSquareQuote, Package, Wrench, DollarSign, ShieldCheck, Building2, MapPin, Users, Layers, Wallet, Receipt, Landmark, ShoppingBag } from 'lucide-react'
import { getCurrentUser } from '@/lib/auth'
import { createClient } from '@/lib/supabase/server'
import { PortalSidebar, type PortalNavItem } from '@/components/portal/PortalSidebar'
import { INSTALLATIONS_ENABLED } from '@/lib/feature-flags'
import { hasFinancialPermission } from '@/lib/financial-permissions'
import { FIXTURE_MAP } from '@/lib/mock/client'
import { USER_LOCATIONS } from '@/lib/mock/fixtures'

export default async function DealerAccountLayout({ children }: { children: React.ReactNode }) {
  // Already validated by the outer /dealer layout; getCurrentUser is
  // request-cached so this doesn't re-hit the database.
  const user = await getCurrentUser()
  if (!user) redirect('/login')

  const role = user.profile.role
  const iconProps = { size: 20, strokeWidth: 2 }

  // Sales manager/director have no dealer company; redirect to their admin section
  if (!user.profile.company_id && (role === 'sales_manager' || role === 'sales_director')) {
    redirect('/admin/double-warranty')
  }

  let isAreDealer = false
  let creditEligible = false
  if (role !== 'realtruck_admin' && user.profile.company_id) {
    const supabase = await createClient()
    const { data: company } = await supabase
      .from('companies')
      .select('is_are_dealer, credit_eligible')
      .eq('id', user.profile.company_id)
      .maybeSingle()
    isAreDealer = Boolean(company?.is_are_dealer)
    // credit_eligible flags whether this dealer transacts through the portal
    // (Order History, Credit & Invoices). Non-ARE dealers are always transactional.
    if (!isAreDealer) creditEligible = true
    else creditEligible = Boolean(company?.credit_eligible)
  }

  // Credit applications are not done through the portal — terms are
  // configured in NetSuite by the finance team. Nav always points to the
  // Financial Overview; location_admin (invoices-only permission) goes
  // directly to Invoices.
  const canSeeCreditSummary = hasFinancialPermission(role, 'view_credit_summary')
  const canSeeInvoicesOnly = hasFinancialPermission(role, 'view_invoices')

  const creditInvoicesNavItem: PortalNavItem | null = canSeeCreditSummary
    ? { href: '/dealer/financial', label: 'Credit & Invoices', description: 'Credit, invoices & statements', icon: <Wallet {...iconProps} /> }
    : canSeeInvoicesOnly
      ? { href: '/dealer/financial/invoices', label: 'Credit & Invoices', description: 'Invoices for your location', icon: <Receipt {...iconProps} /> }
      : null

  // Double Warranty nav: realtruck_admin always sees it; dealer roles only if they
  // have at least one double_warranty_enabled location.
  let showDoubleWarranty = false
  if (role === 'realtruck_admin') {
    showDoubleWarranty = true
  } else if (user.profile.company_id) {
    const allCompanyLocs = (FIXTURE_MAP['locations'] ?? []).filter(
      (l: any) => l.company_id === user.profile.company_id && l.double_warranty_enabled === true,
    )
    if (role === 'location_admin') {
      const allowedIds = new Set(
        USER_LOCATIONS.filter((ul: any) => ul.user_id === user.authId).map((ul: any) => ul.location_id),
      )
      showDoubleWarranty = allCompanyLocs.some((l: any) => allowedIds.has(l.id))
    } else {
      showDoubleWarranty = allCompanyLocs.length > 0
    }
  }

  const items: PortalNavItem[] = [
    { href: '/dealer', label: 'Dashboard', description: 'Overview & insights', icon: <Home {...iconProps} />, exact: true },
    // All dealers receive customer quotes (ARE, LEER, Century, Snugtop).
    // ARE dealers additionally get the external Order Portal link for
    // placing custom cap orders through their separate portal.
    { href: '/dealer/quotes', label: 'Quotes', description: 'Customer cap quotes', icon: <MessageSquareQuote {...iconProps} /> },
    ...(isAreDealer
      ? [{ href: '/dealer/order-portal', label: 'Order Portal', description: 'Order a custom cap', icon: <ShoppingBag {...iconProps} />, external: true }]
      : []),
    // Transactional dealers order product through the portal and have
    // order history, invoicing, and credit available.
    ...(creditEligible
      ? [{ href: '/dealer/orders', label: 'Order History', description: 'Orders from RealTruck', icon: <Package {...iconProps} /> }]
      : []),
    ...(creditEligible && creditInvoicesNavItem ? [creditInvoicesNavItem] : []),
    ...(creditEligible && (role === 'dealer_admin' || role === 'location_admin')
      ? [{ href: '/dealer/payment-methods', label: 'Payment Methods', description: 'Cards & bank accounts', icon: <Landmark {...iconProps} /> }]
      : []),
    ...(INSTALLATIONS_ENABLED
      ? [
          { href: '/dealer/installations', label: 'Installations', description: 'Track & verify installs', icon: <Wrench {...iconProps} /> },
          ...(role !== 'staff'
            ? [{ href: '/dealer/payouts', label: 'Payouts', description: 'Installation earnings', icon: <DollarSign {...iconProps} /> }]
            : []),
        ]
      : []),
    ...(showDoubleWarranty
      ? [{ href: '/dealer/warranties', label: 'Double Warranty', description: 'Register & track double warranties', icon: <ShieldCheck {...iconProps} /> }]
      : []),
    { href: '/dealer/resources', label: 'Resources & Tools', description: 'Marketing materials', icon: <Layers {...iconProps} /> },
    // company/location/user self-service — dealer_admin gets all three,
    // location_admin gets locations+users (scoped to their assignment),
    // staff and realtruck_admin (no company of their own) get none of
    // these here — RT admin manages every dealer from /admin instead.
    ...(role === 'dealer_admin'
      ? [{ href: '/dealer/company', label: 'Company', description: 'Your dealership profile', icon: <Building2 {...iconProps} /> }]
      : []),
    ...(role === 'dealer_admin' || role === 'location_admin'
      ? [
          { href: '/dealer/locations', label: 'Locations', description: 'Manage your locations', icon: <MapPin {...iconProps} /> },
          { href: '/dealer/team', label: 'Team', description: 'Manage your users', icon: <Users {...iconProps} /> },
        ]
      : []),
  ]

  return (
    <div className="flex gap-8">
      <PortalSidebar title="My Account" items={items} />
      <main className="min-w-0 flex-1">{children}</main>
    </div>
  )
}
