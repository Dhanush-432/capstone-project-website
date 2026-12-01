import type { Metadata } from 'next'
import { LoginForm } from '@/components/login-form'

export const metadata: Metadata = {
  title: 'Create account | SmartMed',
  description: 'Create a personal SmartMed user account.',
}

export default function RegisterPage() {
  return <LoginForm mode="register" />
}
