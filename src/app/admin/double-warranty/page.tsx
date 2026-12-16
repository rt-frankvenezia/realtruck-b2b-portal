import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/lib/auth'
import { FIXTURE_MAP } from '@/lib/mock/client'
import { SALES_MANAGER_ASSIGNMENTS } from '@/lib/mock/fixtures'
import AdminDoubleWarrantyClient from '@/components/admin/AdminDoubleWarrantyClient'

const ALLOWED_ROLES = ['realtruck_admin', 'sales_manager', 'sales_director']

export default async function AdminDoubleWarrantyPage() {
  const user = await getCurrentUser()
  if (!user) redirect('/login')

  const role = user.profile.role
  if (!ALLOWED_ROLES.includes(role)) redirect('/admin')

  const allRegistrations = (FIXTURE_MAP['warranty_registrations'] ?? [])
    .sort((a: any, b: any) => new Date(b.submitted_at).getTime() - new Date(a.submitted_at).getTime())

  const allLocations = (FIXTURE_MAP['locations'] ?? []) as any[]
  const allUsers = (FIXTURE_MAP['users'] ?? []) as any[]

  let registrations = allRegistrations
  if (role === 'sales_manager' || role === 'sales_director') {
    const assignedCompanyIds = new Set(
      SALES_MANAGER_ASSIGNMENTS
        .filter((a: any) => a.user_id === user.authId)
        .map((a: any) => a.company_id),
    )
    const assignedLocationIds = new Set(
      allLocations.filter((l: any) => assignedCompanyIds.has(l.company_id)).map((l: any) => l.id),
    )
    registrations = allRegistrations.filter((r: any) => assignedLocationIds.has(r.location_id))
  }

  const locationMap = Object.fromEntries(allLocations.map((l: any) => [l.id, l]))
  const userMap = Object.fromEntries(allUsers.map((u: any) => [u.id, u]))

  return (
    <AdminDoubleWarrantyClient
      registrations={registrations}
      locationMap={locationMap}
      userMap={userMap}
      viewerRole={role}
    />
  )
}
