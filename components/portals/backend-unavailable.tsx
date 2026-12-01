import Link from 'next/link'
import { CircleAlert, HeartPulse } from 'lucide-react'

export function BackendUnavailable({ loginPath, roleName }: { loginPath: string; roleName: string }) {
  return (
    <main className="portal-page">
      <header className="portal-header">
        <a className="portal-brand" href="/" aria-label="SmartMed home">
          <span className="portal-brand-mark"><HeartPulse size={19} /></span>
          <span>SmartMed <span>{roleName}</span></span>
        </a>
      </header>
      <section className="portal-content portal-unavailable" role="status">
        <span className="portal-unavailable-icon"><CircleAlert size={22} /></span>
        <span className="portal-eyebrow">SECURE SESSION CHECK</span>
        <h1>Portal access is waiting on the SmartMed API</h1>
        <p>This page only displays private health updates after the backend verifies your session and role. The API needs a protected <code>GET /api/auth/me</code> endpoint that returns the signed-in user&apos;s id, email, and role.</p>
        <Link className="portal-return" href={loginPath}>Return to sign in</Link>
      </section>
    </main>
  )
}
