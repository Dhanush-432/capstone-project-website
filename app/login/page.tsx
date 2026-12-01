import type { Metadata } from 'next'
import { LoginForm } from '@/components/login-form'

export const metadata: Metadata = {
  title: 'Sign in | SmartMed',
  description: 'Securely sign in to your SmartMed user account or create a new one.',
}

export default function LoginPage() {
  return <LoginForm />
}
