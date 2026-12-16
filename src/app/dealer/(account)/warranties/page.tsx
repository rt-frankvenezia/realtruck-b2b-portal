import { getCurrentUser } from '@/lib/auth'
import { FIXTURE_MAP } from '@/lib/mock/client'
import DoubleWarrantyClient from '@/components/dealer/DoubleWarrantyClient'

export default async function DoubleWarrantyPage() {
  const user = await getCurrentUser()
  if (!user) return null

  const companyId = user.profile.company_id
  if (!companyId) {
    return <div className="p-6 text-sm text-muted-foreground">Double Warranty is available to dealer accounts.</div>
  }

  const allLocations = (FIXTURE_MAP['locations'] ?? []).filter(
    (l: any) => l.company_id === companyId && l.status === 'active',
  )

  const { USER_LOCATIONS } = await import('@/lib/mock/fixtures')
  let userLocations = allLocations
  if (user.profile.role === 'location_admin') {
    const allowedIds = new Set(
      USER_LOCATIONS.filter((ul: any) => ul.user_id === user.authId).map((ul: any) => ul.location_id),
    )
    userLocations = allLocations.filter((l: any) => allowedIds.has(l.id))
  }

  if (userLocations.length === 0) {
    return <div className="p-6 text-sm text-muted-foreground">No active locations found for your account.</div>
  }

  const locationIds = new Set(userLocations.map((l: any) => l.id))
  const registrations = (FIXTURE_MAP['warranty_registrations'] ?? [])
    .filter((r: any) => locationIds.has(r.location_id))
    .sort((a: any, b: any) => new Date(b.submitted_at).getTime() - new Date(a.submitted_at).getTime())

  return (
    <DoubleWarrantyClient
      locations={userLocations}
      registrations={registrations}
      companyId={companyId}
    />
  )
}
