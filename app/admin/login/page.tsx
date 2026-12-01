import type { Metadata } from 'next'
import { LoginForm } from '@/components/login-form'

export const metadata: Metadata = {
  title: 'Administrator sign in | SmartMed',
  description: 'Securely sign in to review SmartMed appointment requests.',
}

export default function AdminLoginPage() {
  return <LoginForm role="ADMIN" />
}
