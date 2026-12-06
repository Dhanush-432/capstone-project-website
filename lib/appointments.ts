import { z } from 'zod'
import { isoDateSchema } from '@/lib/dates'

export const APPOINTMENT_PROVIDERS = ['Dr. Emily Chen', 'Dr. Marcus Reyes', 'Dr. Priya Nair'] as const
export const APPOINTMENT_TYPES = [
  'Annual wellness visit',
  'Follow-up visit',
  'Medication review',
  'Lab results review',
] as const
export const APPOINTMENT_TIME_SLOTS = ['9:00 AM', '9:30 AM', '10:30 AM', '1:00 PM', '2:30 PM', '4:00 PM'] as const

export const APPOINTMENT_STATUS_LABELS = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  cancelled: 'Cancelled',
  completed: 'Completed',
} as const

export type AppointmentStatus = keyof typeof APPOINTMENT_STATUS_LABELS

export type Appointment = {
  id: string
  patientName: string
  email: string
  phone: string | null
  provider: string
  appointmentType: string
  preferredDate: string
  preferredTime: string
  reason: string | null
  status: AppointmentStatus
  createdAt: string
}

export const createAppointmentSchema = z.object({
  patientName: z.string().trim().min(2, 'Enter the patient name.').max(80),
  email: z.email('Enter a valid email address.').max(120),
  phone: z
    .string()
    .trim()
    .max(30)
    .regex(/^[+()\d\s-]*$/, 'Use digits, spaces, or + ( ) - in the phone number.'),
  provider: z.enum(APPOINTMENT_PROVIDERS),
  appointmentType: z.enum(APPOINTMENT_TYPES),
  preferredDate: isoDateSchema,
  preferredTime: z.enum(APPOINTMENT_TIME_SLOTS),
  reason: z.string().trim().max(500),
})

export type CreateAppointmentInput = z.infer<typeof createAppointmentSchema>

export const updateAppointmentSchema = z.object({
  status: z.literal('cancelled'),
})
