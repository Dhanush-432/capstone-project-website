import { desc, eq } from 'drizzle-orm'
import { redirect } from 'next/navigation'
import { BackendUnavailable } from '@/components/portals/backend-unavailable'
import { UserUpdates } from '@/components/portals/user-updates'
import { appointmentRequests } from '@/lib/db/schema'
import { db } from '@/lib/db'
import { getSmartMedIdentity, SmartMedBackendUnavailable } from '@/lib/smartmed-session'

export const metadata = {
  title: 'My appointments | SmartMed',
  description: 'Review your SmartMed appointment requests and their latest status.',
}

export default async function UserPage() {
  let identity
  try {
    identity = await getSmartMedIdentity()
  } catch (error) {
    if (error instanceof SmartMedBackendUnavailable) {
      return <BackendUnavailable loginPath="/login" roleName="My health" />
    }
    throw error
  }

  if (!identity) redirect('/login')
  if (identity.role !== 'USER') redirect('/admin')

  const requests = await db
    .select()
    .from(appointmentRequests)
    .where(eq(appointmentRequests.userId, identity.id))
    .orderBy(desc(appointmentRequests.createdAt))

  return <UserUpdates name={identity.name} requests={requests} />
}
