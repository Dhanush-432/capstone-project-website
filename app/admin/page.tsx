import { desc } from 'drizzle-orm'
import { redirect } from 'next/navigation'
import { AdminUpdates } from '@/components/portals/admin-updates'
import { appointmentRequests } from '@/lib/db/schema'
import { db } from '@/lib/db'
import { getSmartMedIdentity } from '@/lib/smartmed-session'

export const metadata = {
  title: 'Admin appointments | SmartMed',
  description: 'Review SmartMed appointment requests and their latest status.',
}

export default async function AdminPage() {
  const identity = await getSmartMedIdentity()

  if (!identity) redirect('/admin/login')
  if (identity.role !== 'ADMIN') redirect('/user')

  const requests = await db
    .select()
    .from(appointmentRequests)
    .orderBy(desc(appointmentRequests.createdAt))

  return <AdminUpdates requests={requests} />
}
