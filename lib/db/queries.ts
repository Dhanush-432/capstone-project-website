import { and, asc, desc, eq } from 'drizzle-orm'
import type { CreateAppointmentInput } from '@/lib/appointments'
import type { CreatePrescriptionInput, PrescriptionStatus } from '@/lib/prescriptions'
import { db } from './index'
import { appointmentRequests, prescriptions } from './schema'

const appointmentColumns = {
  id: appointmentRequests.id,
  patientName: appointmentRequests.patientName,
  email: appointmentRequests.email,
  phone: appointmentRequests.phone,
  provider: appointmentRequests.provider,
  appointmentType: appointmentRequests.appointmentType,
  preferredDate: appointmentRequests.preferredDate,
  preferredTime: appointmentRequests.preferredTime,
  reason: appointmentRequests.reason,
  status: appointmentRequests.status,
  createdAt: appointmentRequests.createdAt,
}

const prescriptionColumns = {
  id: prescriptions.id,
  medicineName: prescriptions.medicineName,
  dosage: prescriptions.dosage,
  instructions: prescriptions.instructions,
  prescriber: prescriptions.prescriber,
  issuedDate: prescriptions.issuedDate,
  expiryDate: prescriptions.expiryDate,
  refillsRemaining: prescriptions.refillsRemaining,
  status: prescriptions.status,
  notes: prescriptions.notes,
  createdAt: prescriptions.createdAt,
}

export function listAppointments(userId: string) {
  return db
    .select(appointmentColumns)
    .from(appointmentRequests)
    .where(eq(appointmentRequests.userId, userId))
    .orderBy(asc(appointmentRequests.preferredDate), asc(appointmentRequests.createdAt))
}

export async function createAppointment(userId: string, input: CreateAppointmentInput) {
  const [appointment] = await db
    .insert(appointmentRequests)
    .values({
      userId,
      patientName: input.patientName,
      email: input.email,
      phone: input.phone || null,
      provider: input.provider,
      appointmentType: input.appointmentType,
      preferredDate: input.preferredDate,
      preferredTime: input.preferredTime,
      reason: input.reason || null,
    })
    .returning(appointmentColumns)
  return appointment
}

export async function cancelAppointment(userId: string, id: string) {
  const [appointment] = await db
    .update(appointmentRequests)
    .set({ status: 'cancelled' })
    .where(and(eq(appointmentRequests.id, id), eq(appointmentRequests.userId, userId)))
    .returning(appointmentColumns)
  return appointment ?? null
}

export function listPrescriptions(userId: string) {
  return db
    .select(prescriptionColumns)
    .from(prescriptions)
    .where(eq(prescriptions.userId, userId))
    .orderBy(desc(prescriptions.issuedDate), desc(prescriptions.createdAt))
}

export async function createPrescription(userId: string, input: CreatePrescriptionInput) {
  const [prescription] = await db
    .insert(prescriptions)
    .values({
      userId,
      medicineName: input.medicineName,
      dosage: input.dosage,
      instructions: input.instructions || null,
      prescriber: input.prescriber,
      issuedDate: input.issuedDate,
      expiryDate: input.expiryDate || null,
      refillsRemaining: input.refillsRemaining,
      notes: input.notes || null,
    })
    .returning(prescriptionColumns)
  return prescription
}

export async function setPrescriptionStatus(userId: string, id: string, status: PrescriptionStatus) {
  const [prescription] = await db
    .update(prescriptions)
    .set({ status })
    .where(and(eq(prescriptions.id, id), eq(prescriptions.userId, userId)))
    .returning(prescriptionColumns)
  return prescription ?? null
}
