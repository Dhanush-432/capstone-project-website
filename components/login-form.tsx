'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState, type FormEvent } from 'react'
import { authClient } from '@/lib/auth-client'
import { ArrowRight, Check, Eye, EyeOff, HeartPulse, LockKeyhole, ShieldCheck } from 'lucide-react'

type FormMode = 'login' | 'register'
type UserRole = 'USER' | 'ADMIN'
type Completion = 'signed-in' | 'registered'

function registerErrorMessage(code?: string) {
  if (code === 'INVALID_ORIGIN') {
    return 'SmartMed cannot create accounts from this address. Open the app from its official URL and try again.'
  }
  return 'We could not create your account. If you already have one, sign in instead; otherwise check your details and try again.'
}

export function LoginForm({ mode = 'login', role = 'USER' }: { mode?: FormMode; role?: UserRole }) {
  const router = useRouter()
  const isRegister = mode === 'register'
  const destination = role === 'ADMIN' ? '/admin' : '/'
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [completion, setCompletion] = useState<Completion | null>(null)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setIsSubmitting(true)

    try {
      const result = isRegister
        ? await authClient.signUp.email({ name: name.trim(), email: email.trim().toLowerCase(), password })
        : await authClient.signIn.email({ email: email.trim().toLowerCase(), password })

      if (result.error) {
        setError(isRegister
          ? registerErrorMessage(result.error.code)
          : 'Email or password is incorrect, or this account cannot use the selected sign-in option.')
        return
      }

      if (!isRegister) {
        const signedInUser = result.data?.user as typeof result.data.user & { role?: string }
        const authenticatedRole = signedInUser?.role === 'ADMIN' ? 'ADMIN' : 'USER'
        if (authenticatedRole !== role) {
          await authClient.signOut()
          setError('This account cannot use the selected sign-in option.')
          return
        }
      }

      setCompletion(isRegister ? 'registered' : 'signed-in')
      setPassword('')
      router.refresh()
    } catch {
      setError(`We could not reach SmartMed. ${isRegister ? 'Please try creating your account again.' : 'Check your connection and try again.'}`)
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleSignOut() {
    try {
      const result = await authClient.signOut()
      if (result.error) {
        setError('We could not clear this browser session. Please try again.')
        return
      }
      setCompletion(null)
      router.refresh()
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
          {completion ? (
            completion === 'registered' ? (
              <div className="login-success" aria-live="polite">
                <span className="login-success-icon"><Check size={25} /></span>
                <span className="login-eyebrow login-success-eyebrow">ACCOUNT CREATED</span>
                <h2 id="login-title">Welcome to SmartMed.</h2>
                <p>Your account is ready. Open your personal health portal to get started.</p>
                <Link className="login-submit" href="/">
                  Open your health portal <ArrowRight size={17} />
                </Link>
              </div>
            ) : (
              <div className="login-success" aria-live="polite">
                <span className="login-success-icon"><Check size={25} /></span>
                <span className="login-eyebrow login-success-eyebrow">SIGN-IN VERIFIED</span>
                <h2 id="login-title">You&apos;re all set.</h2>
                <p>SmartMed verified your {role === 'ADMIN' ? 'administrator' : 'user'} sign-in. Continue to your portal for a secure session check.</p>
                <Link className="login-submit" href={destination}>
                  Continue to your portal <ArrowRight size={17} />
                </Link>
                {error && <p className="login-error" role="alert">{error}</p>}
                <button className="login-switch-account" type="button" onClick={handleSignOut}>Sign in with a different account</button>
              </div>
            )
          ) : (
            <>
              <div className="login-panel-heading">
                <span className="login-panel-icon"><LockKeyhole size={17} /></span>
                <span className="login-eyebrow">{isRegister ? 'GET STARTED' : 'WELCOME BACK'}</span>
                <h2 id="login-title">{isRegister ? 'Create your SmartMed account' : 'Sign in to SmartMed'}</h2>
                <p>{isRegister ? 'Start your personal health routine with SmartMed.' : `Sign in with your SmartMed ${role === 'ADMIN' ? 'administrator' : 'user'} account.`}</p>
              </div>

              <form className="login-form" onSubmit={handleSubmit}>
                {isRegister && (
                  <label className="login-field" htmlFor="register-name">
                    <span>Full name</span>
                    <input
                      id="register-name"
                      name="name"
                      type="text"
                      autoComplete="name"
                      placeholder="Your name"
                      maxLength={100}
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      required
                    />
                  </label>
                )}

                <label className="login-field" htmlFor={isRegister ? 'register-email' : 'login-email'}>
                  <span>Email address</span>
                  <input
                    id={isRegister ? 'register-email' : 'login-email'}
                    name="email"
                    type="email"
                    autoComplete={isRegister ? 'email' : 'username'}
                    placeholder="you@example.com"
                    maxLength={254}
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    required
                  />
                </label>

                <label className="login-field" htmlFor={isRegister ? 'register-password' : 'login-password'}>
                  <span>Password</span>
                  <span className="login-password-wrap">
                    <input
                      id={isRegister ? 'register-password' : 'login-password'}
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete={isRegister ? 'new-password' : 'current-password'}
                      placeholder={isRegister ? 'Choose a password' : 'Enter your password'}
                      minLength={isRegister ? 8 : undefined}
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
                  {isSubmitting ? (isRegister ? 'Creating account…' : 'Signing in…') : (isRegister ? 'Create user account' : `Sign in as ${role === 'ADMIN' ? 'admin' : 'user'}`)}
                  {!isSubmitting && <ArrowRight size={17} />}
                </button>
                <p className="login-security-note"><LockKeyhole size={13} /> Your password is securely hashed and never stored in plain text.</p>
              </form>

              <p className="login-help">
                {isRegister ? <Link href="/login">Already have an account? Sign in</Link> : role === 'ADMIN' ? <><Link href="/login">Sign in as a user</Link><span aria-hidden="true"> · </span><Link href="/register">Create a new account</Link></> : <><Link href="/register">Create a new account</Link><span aria-hidden="true"> · </span><Link href="/admin/login">Administrator sign in</Link></>}
              </p>
            </>
          )}
        </section>
      </div>
      <footer className="login-footer"><span>© SmartMed</span><span>For your health journey, every day.</span></footer>
    </main>
  )
}
