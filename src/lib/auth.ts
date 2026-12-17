import { cache } from 'react'
import { cookies } from 'next/headers'
import { DEMO_USERS } from '@/lib/mock/session'
import type { Tables } from '@/lib/database.types'
import { FIXTURE_MAP } from '@/lib/mock/client'

export function getSalesAssignedCompanyIds(userId: string): string[] {
  const assignments = (FIXTURE_MAP['sales_manager_assignments'] ?? []) as Array<{ user_id: string; company_id: string }>
  return assignments.filter((a) => a.user_id === userId).map((a) => a.company_id)
}

export type CurrentUser = {
  authId: string
  email: string
  profile: Tables<'users'>
}

export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const cookieStore = await cookies()
  const userId = cookieStore.get('demo_user')?.value ?? DEMO_USERS[0].id

  const demoUser = DEMO_USERS.find((u) => u.id === userId) ?? DEMO_USERS[0]

  const { USERS } = await import('@/lib/mock/fixtures')
  const profile = USERS.find((u) => u.id === demoUser.id)
  if (!profile) return null

  return {
    authId: demoUser.id,
    email: demoUser.email,
    profile: profile as Tables<'users'>,
  }
})
