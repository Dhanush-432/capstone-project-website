'use client'

import { useState, type FormEvent } from 'react'
import { ArrowRight, Check, Eye, EyeOff, HeartPulse, LockKeyhole, ShieldCheck, UserRound } from 'lucide-react'

type AccountRole = 'USER' | 'ADMIN'

export function LoginForm() {
  const [role, setRole] = useState<AccountRole>('USER')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [signedInRole, setSignedInRole] = useState<AccountRole | null>(null)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setIsSubmitting(true)

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, role }),
      })
      const result = (await response.json().catch(() => ({}))) as {
        role?: AccountRole
        error?: string
      }

      if (!response.ok || (result.role !== 'ADMIN' && result.role !== 'USER')) {
        setError(result.error ?? 'We could not sign you in. Please try again.')
        return
      }

      setSignedInRole(result.role)
      setPassword('')
    } catch {
      setError('We could not reach SmartMed. Check your connection and try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleSignOut() {
    try {
      const response = await fetch('/api/auth/logout', { method: 'POST' })
      if (!response.ok) {
        setError('We could not clear this browser session. Please try again.')
        return
      }
      setSignedInRole(null)
      setPassword('')
      setError('')
    } catch {
      setError('We could not clear this browser session. Please try again.')
    }
  }

  return (
    <main className="login-page">
      <div className="login-layout">
        <section className="login-story" aria-labelledby="login-story-title">
          <a className="login-brand" href="/" aria-label="SmartMed home">
            <span className="login-brand-mark"><HeartPulse size={19} strokeWidth={2.2} /></span>
            <span>SmartMed<span className="login-brand-light">.</span></span>
          </a>

          <div className="login-story-copy">
            <span className="login-eyebrow"><span /> A little more care, every day</span>
            <h1 id="login-story-title">Your health routine, <em>in good hands.</em></h1>
            <p>Keep medicines, reminders, and the people who care about you all in one thoughtful place.</p>
          </div>

          <div className="login-story-note">
            <span className="login-note-icon"><ShieldCheck size={18} /></span>
            <span><strong>Care that feels personal</strong><small>Your account is protected by secure sign-in.</small></span>
          </div>
          <div className="login-orbit login-orbit-one" aria-hidden="true" />
          <div className="login-orbit login-orbit-two" aria-hidden="true" />
          <div className="login-orbit login-orbit-three" aria-hidden="true" />
          <div className="login-orbit-dot" aria-hidden="true"><HeartPulse size={30} /></div>
          <span className="login-story-footer">A calmer way to care for yourself.</span>
        </section>

        <section className="login-panel" aria-labelledby="login-title">
          {signedInRole ? (
            <div className="login-success" aria-live="polite">
              <span className="login-success-icon"><Check size={25} /></span>
              <span className="login-eyebrow login-success-eyebrow">SIGN-IN VERIFIED</span>
              <h2 id="login-title">You&apos;re all set.</h2>
              <p>Your {signedInRole === 'ADMIN' ? 'administrator' : 'user'} account has been verified by SmartMed. Your secure session is ready.</p>
              <a className="login-submit" href="/">
                Continue to SmartMed <ArrowRight size={17} />
              </a>
              {error && <p className="login-error" role="alert">{error}</p>}
              <button className="login-switch-account" type="button" onClick={handleSignOut}>Sign in with a different account</button>
            </div>
          ) : (
            <>
              <div className="login-panel-heading">
                <span className="login-panel-icon"><LockKeyhole size={17} /></span>
                <span className="login-eyebrow">WELCOME BACK</span>
                <h2 id="login-title">Sign in to SmartMed</h2>
                <p>Choose your account type to continue.</p>
              </div>

              <form className="login-form" onSubmit={handleSubmit}>
                <fieldset className="login-role-fieldset">
                  <legend>Sign in as</legend>
                  <div className="login-role-options">
                    <label className={`login-role-option ${role === 'USER' ? 'is-selected' : ''}`}>
                      <input
                        type="radio"
                        name="account-role"
                        value="USER"
                        checked={role === 'USER'}
                        onChange={() => { setRole('USER'); setError('') }}
                      />
                      <span className="login-role-icon"><UserRound size={17} /></span>
                      <span className="login-role-copy"><strong>User</strong><small>Personal health account</small></span>
                      <span className="login-role-check" aria-hidden="true"><Check size={12} /></span>
                    </label>
                    <label className={`login-role-option ${role === 'ADMIN' ? 'is-selected' : ''}`}>
                      <input
                        type="radio"
                        name="account-role"
                        value="ADMIN"
                        checked={role === 'ADMIN'}
                        onChange={() => { setRole('ADMIN'); setError('') }}
                      />
                      <span className="login-role-icon"><ShieldCheck size={17} /></span>
                      <span className="login-role-copy"><strong>Administrator</strong><small>Manage SmartMed</small></span>
                      <span className="login-role-check" aria-hidden="true"><Check size={12} /></span>
                    </label>
                  </div>
                </fieldset>

                <label className="login-field" htmlFor="login-email">
                  <span>Email address</span>
                  <input
                    id="login-email"
                    name="email"
                    type="email"
                    autoComplete="username"
                    placeholder="you@example.com"
                    maxLength={254}
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    required
                  />
                </label>

                <label className="login-field" htmlFor="login-password">
                  <span>Password</span>
                  <span className="login-password-wrap">
                    <input
                      id="login-password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      placeholder="Enter your password"
                      maxLength={1024}
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      required
                    />
                    <button
                      className="login-password-toggle"
                      type="button"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      aria-pressed={showPassword}
                      onClick={() => setShowPassword((visible) => !visible)}
                    >
                      {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                    </button>
                  </span>
                </label>

                {error && <p className="login-error" role="alert">{error}</p>}

                <button className="login-submit" type="submit" disabled={isSubmitting}>
                  {isSubmitting ? 'Signing in…' : 'Sign in securely'}
                  {!isSubmitting && <ArrowRight size={17} />}
                </button>
                <p className="login-security-note"><LockKeyhole size={13} /> Your password is sent securely to SmartMed and is never stored here.</p>
              </form>

              <p className="login-help">Need an account? <span>Contact your SmartMed administrator.</span></p>
            </>
          )}
        </section>
      </div>
      <footer className="login-footer"><span>© SmartMed</span><span>For your health journey, every day.</span></footer>
    </main>
  )
}
