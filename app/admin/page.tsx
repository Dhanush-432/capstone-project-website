import { desc } from 'drizzle-orm'
import { redirect } from 'next/navigation'
import { AdminUpdates } from '@/components/portals/admin-updates'
import { BackendUnavailable } from '@/components/portals/backend-unavailable'
import { appointmentRequests } from '@/lib/db/schema'
import { db } from '@/lib/db'
import { getSmartMedIdentity, SmartMedBackendUnavailable } from '@/lib/smartmed-session'

export const metadata = {
  title: 'Admin appointments | SmartMed',
  description: 'Review SmartMed appointment requests and their latest status.',
}

export default async function AdminPage() {
  let identity
  try {
    identity = await getSmartMedIdentity()
  } catch (error) {
    if (error instanceof SmartMedBackendUnavailable) {
      return <BackendUnavailable loginPath="/admin/login" roleName="Admin" />
    }
    throw error
  }

  if (!identity) redirect('/admin/login')
  if (identity.role !== 'ADMIN') redirect('/user')

  const requests = await db
    .select()
    .from(appointmentRequests)
    .orderBy(desc(appointmentRequests.createdAt))

  return <AdminUpdates requests={requests} />
}
