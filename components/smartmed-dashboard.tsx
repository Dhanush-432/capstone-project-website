'use client'

import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { AppointmentsModule } from '@/components/appointments-module'
import { BookAppointmentDialog } from '@/components/book-appointment-dialog'
import {
  Activity, ArrowRight, Bell, CalendarDays,
  Check, CircleHelp, Clock3, HeartPulse, LayoutDashboard,
  Menu, MoreHorizontal, Pill, Plus, Search, ShieldCheck,
  Sparkles, Stethoscope, Users, X,
} from 'lucide-react'

type DoseStatus = 'upcoming' | 'taken' | 'missed'
type Dose = { id: string; medicineId: string; name: string; detail: string; time: string; scheduledTime: string; icon: string; color: string; status: DoseStatus }
type Medicine = { id: string; name: string; strength: string; form: string; frequency: number; stock: number; times: string[] }
type NewMedicine = Omit<Medicine, 'id'>

function formatTime(value: string) {
  const [hourText, minute] = value.split(':')
  const hour = Number(hourText)
  return `${hour % 12 || 12}:${minute} ${hour >= 12 ? 'PM' : 'AM'}`
}

const navigation = [
  { name: 'Overview', icon: LayoutDashboard },
  { name: 'My medicines', icon: Pill, count: '4' },
  { name: 'Appointments', icon: CalendarDays },
  { name: 'Prescriptions', icon: Stethoscope },
]

type NextAppointment = { appointmentType: string; provider: string; preferredDate: string; preferredTime: string; status: string }

export function SmartMedDashboard({ initialMedicines, initialDoses, userName, todayLabel, nextAppointment }: { initialMedicines: Medicine[]; initialDoses: Dose[]; userName: string; todayLabel: string; nextAppointment: NextAppointment | null }) {
  const [activePage, setActivePage] = useState('Overview')
  const [doses, setDoses] = useState(initialDoses)
  const [medicines, setMedicines] = useState(initialMedicines)
  const [menuOpen, setMenuOpen] = useState(false)
  const [addMedicineOpen, setAddMedicineOpen] = useState(false)
  const [bookAppointmentOpen, setBookAppointmentOpen] = useState(false)
  const [medicineQuery, setMedicineQuery] = useState('')
  const [notice, setNotice] = useState('')

  const takenCount = useMemo(() => doses.filter((dose) => dose.status === 'taken').length, [doses])
  const adherencePercent = doses.length ? Math.round((takenCount / doses.length) * 100) : 0
  const lowStockMedicines = medicines.filter((medicine) => medicine.stock <= 7)
  const nextAppointmentDate = nextAppointment ? new Date(`${nextAppointment.preferredDate}T12:00:00`) : null
  const filteredMedicines = useMemo(
    () => medicines.filter((medicine) => medicine.name.toLowerCase().includes(medicineQuery.trim().toLowerCase())),
    [medicines, medicineQuery],
  )
  const markDose = async (id: string, status: DoseStatus) => {
    const dose = doses.find((item) => item.id === id)
    if (!dose || status === 'upcoming') return
    const previousStatus = dose.status
    setDoses((current) => current.map((item) => item.id === id ? { ...item, status } : item))

    try {
      const response = await fetch('/api/doses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          medicineId: dose.medicineId,
          scheduledDate: new Date().toISOString().slice(0, 10),
          scheduledTime: dose.scheduledTime,
          status,
        }),
      })
      if (!response.ok) throw new Error('Could not save dose status')
      setNotice(`${dose.name} marked as ${status}.`)
      window.setTimeout(() => setNotice(''), 2800)
    } catch {
      setDoses((current) => current.map((item) => item.id === id ? { ...item, status: previousStatus } : item))
      setNotice('We could not save that dose update. Please try again.')
    }
  }

  const addMedicine = async (medicine: NewMedicine) => {
    const response = await fetch('/api/medicines', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(medicine),
    })
    const result = await response.json().catch(() => ({})) as Medicine & { message?: string }
    if (!response.ok || !result.id) throw new Error(result.message ?? 'We could not save this medicine. Please try again.')

    setMedicines((current) => [...current, result])
    setDoses((current) => [
      ...current,
      ...result.times.map((scheduledTime) => ({
        id: `${result.id}-${scheduledTime}`,
        medicineId: result.id,
        name: result.name,
        detail: `${result.strength} · 1 ${result.form.toLowerCase()}`,
        time: formatTime(scheduledTime),
        scheduledTime,
        icon: result.name.charAt(0).toUpperCase(),
        color: 'sage',
        status: 'upcoming' as DoseStatus,
      })),
    ])
    setNotice(`${result.name} added to your medicines.`)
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
              <Icon size={18} strokeWidth={1.8} /><span>{name}</span>{(name === 'My medicines' || count) && <span className="nav-count">{name === 'My medicines' ? medicines.length : count}</span>}
            </button>
          ))}
        </nav>
        <div className="sidebar-section-label">SUPPORT</div>
        <button className={`nav-link ${activePage === 'Care team' ? 'nav-active' : ''}`} onClick={() => setActivePage('Care team')}><Users size={18} strokeWidth={1.8} /><span>Care team</span></button>
        <button className={`nav-link ${activePage === 'Health assistant' ? 'nav-active' : ''}`} onClick={() => setActivePage('Health assistant')}><Sparkles size={18} strokeWidth={1.8} /><span>Health assistant</span><span className="new-pill">NEW</span></button>
        <div className="sidebar-bottom">
          <div className="help-card"><span className="help-icon"><CircleHelp size={18} /></span><strong>Need a hand?</strong><p>We&apos;re here to help you feel your best.</p><button onClick={() => setNotice('Help resources are coming soon.')}>Visit help center <ArrowRight size={13} /></button></div>
          <button className="profile-button" onClick={() => setNotice('Profile settings are coming soon.')}><span className="avatar">{userName.trim().split(/\s+/).map((part) => part[0]).slice(0, 2).join('').toUpperCase()}</span><span className="profile-copy"><strong>{userName}</strong><small>Personal account</small></span><MoreHorizontal size={19} /></button>
        </div>
      </aside>

      {menuOpen && <button className="mobile-backdrop" aria-label="Close navigation" onClick={() => setMenuOpen(false)} />}
      <main className="main-area" id="overview">
        <header className="topbar">
          <button className="mobile-menu" aria-label="Open navigation" onClick={() => setMenuOpen(true)}><Menu size={21} /></button>
          <div className="breadcrumb"><span>My space</span><span className="crumb-divider">/</span><strong>{activePage}</strong></div>
          <div className="topbar-actions"><span className="today-date"><CalendarDays size={15} /> {todayLabel}</span><button className="icon-button notification-button" aria-label="Notifications" onClick={() => setNotice('You’re all caught up on notifications.')}><Bell size={18} /><i /></button><a className="topbar-signin" href="/user">My appointments</a></div>
        </header>

        <div className="page-content">
          <section className="welcome-row">
            <div><div className="eyebrow"><span className="live-dot" /> YOUR HEALTH, IN HARMONY</div><h1>{activePage === 'Overview' ? `Good morning, ${userName.trim().split(/\s+/)[0] || 'there'}` : activePage}</h1><p className="welcome-copy">{activePage === 'Appointments' ? 'Request a visit with your care team.' : 'A little progress each day adds up to a healthier you.'}</p></div>
            {activePage !== 'Appointments' && <button className="add-medicine" onClick={() => setAddMedicineOpen(true)}><Plus size={17} /> Add a medicine</button>}
          </section>

          {activePage === 'My medicines' ? <section className="panel medicine-library">
            <div className="medicine-library-heading"><div><div className="section-overline">YOUR MEDICATIONS</div><h2>Medicine cabinet <span className="heading-count">{medicines.length} medicines</span></h2></div><button className="add-medicine" onClick={() => setAddMedicineOpen(true)}><Plus size={16} /> Add a medicine</button></div>
            <label className="medicine-search"><Search size={16} /><span className="sr-only">Search medicines</span><input value={medicineQuery} onChange={(event) => setMedicineQuery(event.target.value)} placeholder="Search your medicines" /></label>
            <div className="medicine-library-list">{filteredMedicines.length ? filteredMedicines.map((medicine) => <article className="medicine-library-row" key={medicine.id}><span className="medicine-icon sage"><Pill size={16} /></span><div className="medicine-library-copy"><strong>{medicine.name}</strong><span>{medicine.strength} · {medicine.form}</span></div><div className="medicine-library-frequency"><span>{medicine.frequency}× daily</span><small>{medicine.times.map(formatTime).join(' · ')}</small></div><div className={`medicine-stock ${medicine.stock <= 7 ? 'medicine-stock-low' : ''}`}><strong>{medicine.stock}</strong><span>in stock</span></div></article>) : <div className="medicine-empty"><Pill size={20} /><strong>No medicines match that search.</strong><span>Try another medicine name.</span></div>}</div>
          </section> : activePage === 'Overview' ? <>
            <section className="stat-grid" aria-label="Health summary">
              <article className="stat-card adherence-card"><div className="stat-top"><span className="stat-label">TODAY&apos;S ADHERENCE</span><span className="stat-icon mint"><Activity size={17} /></span></div><div className="stat-value">{adherencePercent}<span className="stat-unit">%</span><span className="trend neutral">today</span></div><div className="stat-foot"><span>based on today&apos;s doses</span><div className="progress-track"><span style={{width:`${adherencePercent}%`}} /></div></div></article>
              <article className="stat-card"><div className="stat-top"><span className="stat-label">DOSES TODAY</span><span className="stat-icon lilac"><Pill size={17} /></span></div><div className="stat-value">{takenCount}<span className="stat-muted"> / {doses.length}</span><span className="trend neutral">{doses.length - takenCount} left</span></div><div className="progress-track"><span style={{width:`${adherencePercent}%`}} /></div><div className="stat-foot"><span>{takenCount} completed so far</span><span>{adherencePercent}%</span></div></article>
              <article className="stat-card stock-card"><div className="stat-top"><span className="stat-label">NEEDS YOUR ATTENTION</span><span className="stat-icon amber"><Bell size={17} /></span></div><div className="stat-value">{lowStockMedicines.length}<span className="stat-muted"> {lowStockMedicines.length === 1 ? 'item' : 'items'}</span><span className={`trend ${lowStockMedicines.length ? 'attention' : 'positive'}`}>{lowStockMedicines.length ? 'Low stock' : 'On track'}</span></div><div className="stock-message"><span className="stock-dot" /> {lowStockMedicines[0] ? `${lowStockMedicines[0].name} · ${lowStockMedicines[0].stock} remaining` : 'No medicines running low'}</div><button className="text-link" onClick={() => {setActivePage('My medicines'); setNotice('Showing your medicine list.')}}>Review stock <ArrowRight size={14} /></button></article>
            </section>

            <section className="content-grid">
              <article className="panel doses-panel"><div className="panel-heading"><div><div className="section-overline">YOUR ROUTINE</div><h2>Today&apos;s doses <span className="heading-count">{takenCount} of {doses.length}</span></h2></div><button className="subtle-button" onClick={() => setActivePage('My medicines')}>View schedule <ArrowRight size={15} /></button></div>
                <div className="dose-list">{doses.length ? doses.map((dose) => <div className={`dose-row ${dose.status === 'taken' ? 'dose-complete' : ''}`} key={dose.id}><span className={`medicine-icon ${dose.color}`}>{dose.icon}</span><div className="dose-info"><strong>{dose.name}</strong><span>{dose.detail}</span></div><div className="dose-time"><Clock3 size={14} />{dose.time}</div>{dose.status === 'taken' ? <span className="taken-badge"><Check size={13} /> Taken</span> : <div className="dose-actions"><button className="mark-button" onClick={() => markDose(dose.id, 'taken')} aria-label={`Mark ${dose.name} as taken`}>Mark taken</button><button className="dose-more" aria-label={`More options for ${dose.name}`} onClick={() => markDose(dose.id, 'missed')} title="Mark as missed"><MoreHorizontal size={18} /></button></div>}</div>) : <div className="medicine-empty"><Pill size={20} /><strong>No doses scheduled for today.</strong><span>Add a medicine to start your schedule.</span></div>}</div>
                <button className="schedule-link" onClick={() => setActivePage('My medicines')}><CalendarDays size={15} /> See your full medication schedule <ArrowRight size={14} /></button>
              </article>
              <article className="panel appointment-panel"><div className="panel-heading"><div><div className="section-overline">COMING UP</div><h2>Next appointment</h2></div><button className="more-button" aria-label="Appointment options" onClick={() => setNotice('Appointment options are coming soon.')}><MoreHorizontal size={20} /></button></div><div className="appointment-card">{nextAppointment && nextAppointmentDate ? <><div className="appointment-date"><span>{nextAppointmentDate.toLocaleDateString('en-US', { month: 'short' }).toUpperCase()}</span><strong>{nextAppointmentDate.getDate()}</strong><span>{nextAppointmentDate.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase()}</span></div><div className="appointment-details"><strong>{nextAppointment.appointmentType}</strong><span>{nextAppointment.provider}</span><span className="appointment-location">{nextAppointment.status === 'confirmed' ? 'Confirmed' : 'Awaiting confirmation'}</span></div></> : <div className="appointment-details"><strong>No upcoming appointment</strong><span>Requests you submit will appear here.</span></div>}</div><div className="appointment-action-row"><button className="appointment-action" onClick={() => setActivePage('Appointments')}>View appointment details <ArrowRight size={14} /></button><button className="appointment-book-link" onClick={() => setBookAppointmentOpen(true)}>Book another</button></div></article>
            </section>

            <section className="bottom-grid"><article className="panel adherence-panel"><div className="panel-heading"><div><div className="section-overline">A GOOD RHYTHM</div><h2>Adherence over time</h2></div><span className="period-select">Last 7 days</span></div><div className="medicine-empty"><Activity size={20} /><strong>Adherence history will build as you log doses.</strong><span>Your recorded dose activity will appear here.</span></div></article>
              <article className="panel care-panel"><div className="section-overline">YOUR CIRCLE OF CARE</div><h2>Better together.</h2><p>Invite someone you trust to stay in the loop on your health journey.</p><div className="care-avatars"><span className="care-avatar avatar-one">{userName.trim().split(/\s+/).map((part) => part[0]).slice(0, 2).join('').toUpperCase()}</span><span className="care-avatar avatar-two"><Plus size={15}/></span><span className="care-caption">You&apos;re in control of what they see.</span></div><button className="care-invite" onClick={() => setNotice('Caregiver invitations are coming soon.')}>Invite a caregiver <ArrowRight size={14} /></button><div className="privacy-note"><ShieldCheck size={14} /> Your health data stays private and secure</div></article></section>
            <footer className="page-footer"><span>Taking care of you, one day at a time.</span><span>Need medical advice? Always talk with your healthcare provider.</span></footer>
          </> : activePage === 'Appointments' ? <AppointmentsModule onBookAppointment={() => setBookAppointmentOpen(true)} nextAppointment={nextAppointment} /> : <section className="panel section-placeholder"><span className="section-placeholder-icon">{activePage === 'Appointments' ? <CalendarDays/> : activePage === 'Prescriptions' ? <Stethoscope/> : activePage === 'Care team' ? <Users/> : <Sparkles/>}</span><div className="section-overline">SMARTMED · {activePage.toUpperCase()}</div><h2>Your {activePage.toLowerCase()}, all in one place.</h2><p>This section is ready for your next step. Your medicine schedule is stored securely in your SmartMed account.</p><button className="add-medicine" onClick={() => setActivePage('Overview')}>Back to overview <ArrowRight size={15}/></button></section>}
        </div>
      </main>
      <AddMedicineDialog open={addMedicineOpen} onClose={() => setAddMedicineOpen(false)} onAdd={addMedicine} />
      <BookAppointmentDialog open={bookAppointmentOpen} onClose={() => setBookAppointmentOpen(false)} />
      {notice && <div className="toast-message" role="status"><Check size={16}/>{notice}<button aria-label="Dismiss notification" onClick={() => setNotice('')}><X size={15}/></button></div>}
    </div>
  )
}

function AddMedicineDialog({ open, onClose, onAdd }: { open: boolean; onClose: () => void; onAdd: (medicine: NewMedicine) => Promise<void> }) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [submitError, setSubmitError] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = event.currentTarget
    const values = new FormData(form)
    const frequency = Number(values.get('frequency'))
    const firstDose = String(values.get('time'))
    const [hour, minute] = firstDose.split(':').map(Number)
    const intervals = frequency === 3 ? [0, 5, 10] : frequency === 2 ? [0, 12] : [0]
    const times = intervals.map((interval) => {
      const scheduledTime = new Date()
      scheduledTime.setHours(hour + interval, minute, 0, 0)
      return `${String(scheduledTime.getHours()).padStart(2, '0')}:${String(scheduledTime.getMinutes()).padStart(2, '0')}`
    })

    setSubmitError('')
    setIsSaving(true)
    try {
      await onAdd({
        name: String(values.get('name')).trim(),
        strength: String(values.get('strength')).trim(),
        form: String(values.get('form')),
        frequency,
        stock: Number(values.get('stock')),
        times,
      })
      form.reset()
      onClose()
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : 'We could not save this medicine.')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className="medicine-dialog"
      aria-labelledby="medicine-dialog-title"
      onCancel={(event) => { event.preventDefault(); onClose() }}
      onClick={(event) => {
        const bounds = event.currentTarget.getBoundingClientRect()
        if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) onClose()
      }}
    >
      <div className="dialog-heading"><div><div className="section-overline">MEDICINE CABINET</div><h2 id="medicine-dialog-title">Add a medicine</h2><p>Add the details from your medicine label to set up your reminders.</p></div><button type="button" className="dialog-close" aria-label="Close add medicine form" onClick={onClose}><X size={18} /></button></div>
      <form className="medicine-form" onSubmit={handleSubmit}>
        <label className="medicine-field"><span>Medicine name <i>*</i></span><input name="name" required maxLength={80} autoComplete="off" placeholder="e.g. Vitamin D3" autoFocus /></label>
        <div className="medicine-form-row">
          <label className="medicine-field"><span>Strength or dose <i>*</i></span><input name="strength" required maxLength={40} placeholder="e.g. 500 mg" /></label>
          <label className="medicine-field"><span>Form <i>*</i></span><select name="form" defaultValue="Tablet"><option>Tablet</option><option>Capsule</option><option>Liquid</option><option>Softgel</option><option>Inhaler</option><option>Other</option></select></label>
        </div>
        <div className="medicine-form-row">
          <label className="medicine-field"><span>Frequency <i>*</i></span><select name="frequency" defaultValue="1"><option value="1">Once daily</option><option value="2">Twice daily</option><option value="3">Three times daily</option></select></label>
          <label className="medicine-field"><span>First reminder <i>*</i></span><input name="time" type="time" defaultValue="08:00" required /></label>
        </div>
        <label className="medicine-field"><span>Current stock <i>*</i></span><div className="stock-input"><input name="stock" type="number" min="0" max="10000" defaultValue="30" required /><span>units</span></div></label>
        <p className="medicine-form-hint"><ShieldCheck size={15} /> Medicines are saved to your account. Always follow your prescriber&apos;s instructions.</p>
        {submitError && <p className="login-error" role="alert">{submitError}</p>}
        <div className="medicine-form-actions"><button type="button" className="cancel-button" onClick={onClose} disabled={isSaving}>Cancel</button><button type="submit" className="add-medicine" disabled={isSaving}><Plus size={16} /> {isSaving ? 'Saving…' : 'Save medicine'}</button></div>
      </form>
    </dialog>
  )
}
