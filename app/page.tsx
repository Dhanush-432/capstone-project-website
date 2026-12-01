import { and, asc, eq, gte, inArray } from 'drizzle-orm'
import { redirect } from 'next/navigation'
import { SmartMedDashboard } from '@/components/smartmed-dashboard'
import { db } from '@/lib/db'
import { appointmentRequests, doseLogs, medicines } from '@/lib/db/schema'
import { getSmartMedIdentity } from '@/lib/smartmed-session'

export default async function Page() {
  const identity = await getSmartMedIdentity()
  if (!identity) redirect('/login')
  if (identity.role !== 'USER') redirect('/admin')

  const today = new Date().toISOString().slice(0, 10)
  const [userMedicines, todayLogs, upcomingRequests] = await Promise.all([
    db.select().from(medicines)
      .where(eq(medicines.userId, identity.id))
      .orderBy(asc(medicines.name)),
    db.select().from(doseLogs)
      .where(and(eq(doseLogs.userId, identity.id), eq(doseLogs.scheduledDate, today))),
    db.select({
      appointmentType: appointmentRequests.appointmentType,
      provider: appointmentRequests.provider,
      preferredDate: appointmentRequests.preferredDate,
      preferredTime: appointmentRequests.preferredTime,
      status: appointmentRequests.status,
    }).from(appointmentRequests)
      .where(and(
        eq(appointmentRequests.userId, identity.id),
        gte(appointmentRequests.preferredDate, today),
        inArray(appointmentRequests.status, ['pending', 'confirmed']),
      ))
      .orderBy(asc(appointmentRequests.preferredDate))
      .limit(1),
  ])
  const logsByDose = new Map(todayLogs.map((log) => [`${log.medicineId}-${log.scheduledTime}`, log.status]))
  const initialDoses = userMedicines.flatMap((medicine) => medicine.times.map((time) => {
    const [hourText, minute] = time.split(':')
    const hour = Number(hourText)
    const displayTime = `${hour % 12 || 12}:${minute} ${hour >= 12 ? 'PM' : 'AM'}`
    return {
      id: `${medicine.id}-${time}`,
      medicineId: medicine.id,
      name: medicine.name,
      detail: `${medicine.strength} · 1 ${medicine.form.toLowerCase()}`,
      time: displayTime,
      scheduledTime: time,
      icon: medicine.name.charAt(0).toUpperCase(),
      color: 'sage',
      status: (logsByDose.get(`${medicine.id}-${time}`) ?? 'upcoming') as 'upcoming' | 'taken' | 'missed',
    }
  }))

  const todayLabel = new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric' }).format(new Date())

  return <SmartMedDashboard initialMedicines={userMedicines} initialDoses={initialDoses} userName={identity.name} todayLabel={todayLabel} nextAppointment={upcomingRequests[0] ?? null} />
}
