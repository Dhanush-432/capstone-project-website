import { headers } from 'next/headers'
import { auth } from '@/lib/auth'

export type SmartMedIdentity = {
  id: string
  email: string
  name: string
  role: 'USER' | 'ADMIN'
}

export async function getSmartMedIdentity(): Promise<SmartMedIdentity | null> {
  const session = await auth.api.getSession({ headers: await headers() })
  const user = session?.user
  if (!user) return null

  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role === 'ADMIN' ? 'ADMIN' : 'USER',
  }
}
