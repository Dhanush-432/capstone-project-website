import type { Metadata } from 'next'
import { LoginForm } from '@/components/login-form'

export const metadata: Metadata = {
  title: 'Sign in | SmartMed',
  description: 'Securely sign in to your SmartMed health account.',
}

export default function LoginPage() {
  return <LoginForm role="USER" />
}
