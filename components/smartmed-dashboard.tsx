'use client'

import { useMemo, useState } from 'react'
import {
  Activity, ArrowDownRight, ArrowRight, ArrowUpRight, Bell, CalendarDays, CalendarRange,
  Check, ChevronDown, CircleHelp, Clock3, HeartPulse, LayoutDashboard,
  Menu, MoreHorizontal, Pill, Plus, Search, Settings2, ShieldCheck,
  Sparkles, Stethoscope, TrendingUp, Users, X,
} from 'lucide-react'
import { AppointmentsSection } from '@/components/appointments/appointments-section'
import { PrescriptionsSection } from '@/components/prescriptions/prescriptions-section'
import { CalendarSection } from '@/components/calendar/calendar-section'
import { HealthAssistantSection } from '@/components/health-assistant/health-assistant-section'
import { formatLongDate } from '@/lib/dates'

type DoseStatus = 'upcoming' | 'taken' | 'missed'
type Dose = { id: number; name: string; detail: string; time: string; icon: string; color: string; status: DoseStatus }

const startingDoses: Dose[] = [
  { id: 1, name: 'Vitamin D3', detail: '2000 IU · 1 capsule', time: '8:00 AM', icon: 'D', color: 'sunshine', status: 'taken' },
  { id: 2, name: 'Metformin', detail: '500 mg · 1 tablet', time: '12:30 PM', icon: 'M', color: 'sage', status: 'upcoming' },
  { id: 3, name: 'Omega-3', detail: '1000 mg · 2 softgels', time: '6:00 PM', icon: 'O', color: 'lavender', status: 'upcoming' },
]

const navigation = [
  { name: 'Overview', icon: LayoutDashboard },
  { name: 'My medicines', icon: Pill, count: '4' },
  { name: 'Appointments', icon: CalendarDays },
  { name: 'Calendar', icon: CalendarRange },
  { name: 'Prescriptions', icon: Stethoscope },
]

export function SmartMedDashboard() {
  const [activePage, setActivePage] = useState('Overview')
  const [doses, setDoses] = useState(startingDoses)
  const [menuOpen, setMenuOpen] = useState(false)
  const [showAll, setShowAll] = useState(false)
  const [notice, setNotice] = useState('')

  const takenCount = useMemo(() => doses.filter((dose) => dose.status === 'taken').length, [doses])
  const markDose = (id: number, status: DoseStatus) => {
    setDoses((current) => current.map((dose) => dose.id === id ? { ...dose, status } : dose))
    const dose = doses.find((item) => item.id === id)
    setNotice(`${dose?.name ?? 'Dose'} marked as ${status}.`)
    window.setTimeout(() => setNotice(''), 2800)
  }

  return (
    <div className="app-shell">
      <aside className={`sidebar ${menuOpen ? 'sidebar-open' : ''}`}>
        <a className="brand" href="#overview" onClick={() => setActivePage('Overview')} aria-label="SmartMed home">
          <span className="brand-mark"><HeartPulse size={21} strokeWidth={2.2} /></span>
          <span>smart<span className="brand-light">med</span></span>
        </a>
        <div className="workspace-label">YOUR SPACE</div>
        <nav className="primary-nav" aria-label="Main navigation">
          {navigation.map(({ name, icon: Icon, count }) => (
            <button key={name} className={`nav-link ${activePage === name ? 'nav-active' : ''}`} onClick={() => { setActivePage(name); setMenuOpen(false) }}>
              <Icon size={18} strokeWidth={1.8} /><span>{name}</span>{count && <span className="nav-count">{count}</span>}
            </button>
          ))}
        </nav>
        <div className="sidebar-section-label">SUPPORT</div>
        <button className={`nav-link ${activePage === 'Care team' ? 'nav-active' : ''}`} onClick={() => setActivePage('Care team')}><Users size={18} strokeWidth={1.8} /><span>Care team</span></button>
        <button className={`nav-link ${activePage === 'Health assistant' ? 'nav-active' : ''}`} onClick={() => setActivePage('Health assistant')}><Sparkles size={18} strokeWidth={1.8} /><span>Health assistant</span><span className="new-pill">NEW</span></button>
        <div className="sidebar-bottom">
          <div className="help-card"><span className="help-icon"><CircleHelp size={18} /></span><strong>Need a hand?</strong><p>We&apos;re here to help you feel your best.</p><button onClick={() => setNotice('Help resources are coming soon.')}>Visit help center <ArrowRight size={13} /></button></div>
          <button className="profile-button" onClick={() => setNotice('Profile settings are coming soon.')}><span className="avatar">JD</span><span className="profile-copy"><strong>Jordan Davis</strong><small>Personal account</small></span><MoreHorizontal size={19} /></button>
        </div>
      </aside>

      {menuOpen && <button className="mobile-backdrop" aria-label="Close navigation" onClick={() => setMenuOpen(false)} />}
      <main className="main-area" id="overview">
        <header className="topbar">
          <button className="mobile-menu" aria-label="Open navigation" onClick={() => setMenuOpen(true)}><Menu size={21} /></button>
          <div className="breadcrumb"><span>My space</span><span className="crumb-divider">/</span><strong>{activePage}</strong></div>
          <div className="topbar-actions"><span className="today-date" suppressHydrationWarning><CalendarDays size={15} /> {formatLongDate(new Date())}</span><button className="icon-button notification-button" aria-label="Notifications" onClick={() => setNotice('You’re all caught up on notifications.')}><Bell size={18} /><i /></button></div>
        </header>

        <div className="page-content">
          <section className="welcome-row">
            <div><div className="eyebrow"><span className="live-dot" /> YOUR HEALTH, IN HARMONY</div><h1>{activePage === 'Overview' ? 'Good morning, Jordan' : activePage}</h1><p className="welcome-copy">A little progress each day adds up to a healthier you.</p></div>
            <button className="add-medicine" onClick={() => setNotice('Medicine form is ready to connect to your project backend.')}><Plus size={17} /> Add a medicine</button>
          </section>

          {activePage === 'Overview' ? <>
            <section className="stat-grid" aria-label="Health summary">
              <article className="stat-card adherence-card"><div className="stat-top"><span className="stat-label">WEEKLY ADHERENCE</span><span className="stat-icon mint"><Activity size={17} /></span></div><div className="stat-value">92<span className="stat-unit">%</span><span className="trend positive"><ArrowUpRight size={14} /> 8.2%</span></div><div className="stat-foot"><span>vs. last week</span><div className="mini-bars" aria-label="Weekly adherence trend"><i style={{height:'40%'}}/><i style={{height:'59%'}}/><i style={{height:'50%'}}/><i style={{height:'73%'}}/><i style={{height:'63%'}}/><i style={{height:'83%'}}/><i className="bar-today" style={{height:'96%'}}/></div></div></article>
              <article className="stat-card"><div className="stat-top"><span className="stat-label">DOSES TODAY</span><span className="stat-icon lilac"><Pill size={17} /></span></div><div className="stat-value">{takenCount}<span className="stat-muted"> / {doses.length}</span><span className="trend neutral">{doses.length - takenCount} left</span></div><div className="progress-track"><span style={{width:`${(takenCount / doses.length) * 100}%`}} /></div><div className="stat-foot"><span>{takenCount} completed so far</span><span>{Math.round((takenCount / doses.length) * 100)}%</span></div></article>
              <article className="stat-card stock-card"><div className="stat-top"><span className="stat-label">NEEDS YOUR ATTENTION</span><span className="stat-icon amber"><Bell size={17} /></span></div><div className="stat-value">1<span className="stat-muted"> item</span><span className="trend attention"><ArrowDownRight size={14} /> Low stock</span></div><div className="stock-message"><span className="stock-dot" /> Metformin · about 5 days left</div><button className="text-link" onClick={() => {setActivePage('My medicines'); setNotice('Showing your medicine list.')}}>Review stock <ArrowRight size={14} /></button></article>
            </section>

            <section className="content-grid">
              <article className="panel doses-panel"><div className="panel-heading"><div><div className="section-overline">YOUR ROUTINE</div><h2>Today&apos;s doses <span className="heading-count">{takenCount} of {doses.length}</span></h2></div><button className="subtle-button" onClick={() => setShowAll(!showAll)}>{showAll ? 'Today' : 'View schedule'} <ArrowRight size={15} /></button></div>
                <div className="dose-list">{[...doses, ...(showAll ? [{id:4,name:'Evening reminder',detail:'Your daily routine check-in',time:'8:00 PM',icon:'✓',color:'blue',status:'upcoming' as DoseStatus}] : [])].map((dose) => <div className={`dose-row ${dose.status === 'taken' ? 'dose-complete' : ''}`} key={dose.id}><span className={`medicine-icon ${dose.color}`}>{dose.icon}</span><div className="dose-info"><strong>{dose.name}</strong><span>{dose.detail}</span></div><div className="dose-time"><Clock3 size={14} />{dose.time}</div>{dose.status === 'taken' ? <span className="taken-badge"><Check size={13} /> Taken</span> : <div className="dose-actions"><button className="mark-button" onClick={() => markDose(dose.id, 'taken')} aria-label={`Mark ${dose.name} as taken`}>Mark taken</button><button className="dose-more" aria-label={`More options for ${dose.name}`} onClick={() => markDose(dose.id, 'missed')} title="Mark as missed"><MoreHorizontal size={18} /></button></div>}</div>)}</div>
                <button className="schedule-link" onClick={() => setShowAll(!showAll)}><CalendarDays size={15} /> {showAll ? 'Show less' : 'See your full medication schedule'} <ArrowRight size={14} /></button>
              </article>
              <article className="panel appointment-panel"><div className="panel-heading"><div><div className="section-overline">COMING UP</div><h2>Next appointment</h2></div><button className="more-button" aria-label="Appointment options" onClick={() => setNotice('Appointment options are coming soon.')}><MoreHorizontal size={20} /></button></div><div className="appointment-card"><div className="appointment-date"><span>OCT</span><strong>28</strong><span>MON</span></div><div className="appointment-details"><strong>Annual wellness visit</strong><span>Dr. Emily Chen</span><span className="appointment-location"><Stethoscope size={13} /> Northside Family Clinic</span></div></div><div className="appointment-meta"><span><Clock3 size={14} /> 10:30 AM · 30 min</span><span className="confirmed"><Check size={12} /> Confirmed</span></div><button className="appointment-action" onClick={() => setActivePage('Appointments')}>View appointment details <ArrowRight size={14} /></button></article>
            </section>

            <section className="bottom-grid"><article className="panel adherence-panel"><div className="panel-heading"><div><div className="section-overline">A GOOD RHYTHM</div><h2>Adherence over time</h2></div><button className="period-select" onClick={() => setNotice('Showing your last 7 days.')}>Last 7 days <ChevronDown size={14} /></button></div><div className="chart-wrap"><div className="chart-y-labels"><span>100%</span><span>75%</span><span>50%</span><span>25%</span><span>0%</span></div><div className="chart-main"><div className="chart-grid-lines"><i/><i/><i/><i/><i/></div><div className="chart-columns">{[{day:'W',n:72},{day:'T',n:86},{day:'F',n:66},{day:'S',n:100},{day:'S',n:83},{day:'M',n:92},{day:'T',n:67}].map((bar,i)=><div className="chart-column" key={i}><span className={`chart-bar ${i===6?'chart-bar-today':''}`} style={{height:`${bar.n}%`}}/><small>{bar.day}</small></div>)}</div></div></div><div className="chart-caption"><span><i className="legend-dot" /> Doses taken</span><span className="caption-average"><TrendingUp size={14} /> 92% weekly average</span></div></article>
              <article className="panel care-panel"><div className="section-overline">YOUR CIRCLE OF CARE</div><h2>Better together.</h2><p>Invite someone you trust to stay in the loop on your health journey.</p><div className="care-avatars"><span className="care-avatar avatar-one">JD</span><span className="care-avatar avatar-two"><Plus size={15}/></span><span className="care-caption">You&apos;re in control of what they see.</span></div><button className="care-invite" onClick={() => setNotice('Caregiver invitations are coming soon.')}>Invite a caregiver <ArrowRight size={14} /></button><div className="privacy-note"><ShieldCheck size={14} /> Your health data stays private and secure</div></article></section>
            <footer className="page-footer"><span>Taking care of you, one day at a time.</span><span>Need medical advice? Always talk with your healthcare provider.</span></footer>
          </> : activePage === 'Appointments' ? <AppointmentsSection onNotice={setNotice} /> : activePage === 'Prescriptions' ? <PrescriptionsSection onNotice={setNotice} /> : activePage === 'Calendar' ? <CalendarSection /> : activePage === 'Health assistant' ? <HealthAssistantSection /> : <section className="panel section-placeholder"><span className="section-placeholder-icon">{activePage === 'My medicines' ? <Pill/> : activePage === 'Care team' ? <Users/> : <Sparkles/>}</span><div className="section-overline">SMARTMED · {activePage.toUpperCase()}</div><h2>Your {activePage.toLowerCase()}, all in one place.</h2><p>This section is ready for the next step in your capstone build. Connect it to your Spring Boot API and MySQL database to manage real health records securely.</p><button className="add-medicine" onClick={() => setActivePage('Overview')}>Back to overview <ArrowRight size={15}/></button></section>}
        </div>
      </main>
      {notice && <div className="toast-message" role="status"><Check size={16}/>{notice}<button aria-label="Dismiss notification" onClick={() => setNotice('')}><X size={15}/></button></div>}
    </div>
  )
}
