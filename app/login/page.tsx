import type { Metadata } from 'next'
import { LoginForm } from '@/components/login-form'

export const metadata: Metadata = {
  title: 'Sign in | SmartMed',
  description: 'Securely sign in to SmartMed as a user or administrator.',
}

export default function LoginPage() {
  return <LoginForm />
}
