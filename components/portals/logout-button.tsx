'use client'

import { useState } from 'react'
import { LogOut } from 'lucide-react'

export function LogoutButton({ loginPath }: { loginPath: string }) {
  const [isSigningOut, setIsSigningOut] = useState(false)
  const [error, setError] = useState('')

  async function signOut() {
    if (isSigningOut) return
    setIsSigningOut(true)
    setError('')
    try {
      const response = await fetch('/api/auth/logout', { method: 'POST' })
      if (!response.ok) throw new Error('Sign-out failed')
      window.location.assign(loginPath)
    } catch {
      setError('Could not sign out. Please try again.')
    } finally {
      setIsSigningOut(false)
    }
  }

  return (
    <div className="portal-signout-wrap">
      {error && <span className="portal-signout-error" role="alert">{error}</span>}
      <button className="portal-signout" type="button" onClick={signOut} disabled={isSigningOut}>
        <LogOut size={15} /> {isSigningOut ? 'Signing out…' : 'Sign out'}
      </button>
    </div>
  )
}
