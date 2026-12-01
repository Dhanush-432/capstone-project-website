import { redirect } from 'next/navigation'
import { BackendUnavailable } from '@/components/portals/backend-unavailable'
import { SmartMedDashboard } from '@/components/smartmed-dashboard'
import { getSmartMedIdentity, SmartMedBackendUnavailable } from '@/lib/smartmed-session'

export default async function Page() {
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

  return <SmartMedDashboard />
}
