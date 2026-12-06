import { z } from 'zod'
import { isoDateSchema } from '@/lib/dates'

export const PRESCRIPTION_STATUSES = ['active', 'archived'] as const
export type PrescriptionStatus = (typeof PRESCRIPTION_STATUSES)[number]

export type PrescriptionState = PrescriptionStatus | 'expired'

export const PRESCRIPTION_STATE_LABELS: Record<PrescriptionState, string> = {
  active: 'Active',
  expired: 'Expired',
  archived: 'Archived',
}

export type Prescription = {
  id: string
  medicineName: string
  dosage: string
  instructions: string | null
  prescriber: string
  issuedDate: string
  expiryDate: string | null
  refillsRemaining: number
  status: PrescriptionStatus
  notes: string | null
  createdAt: string
}

export function getPrescriptionState(prescription: Prescription, todayIso: string): PrescriptionState {
  if (prescription.status === 'archived') return 'archived'
  if (prescription.expiryDate && prescription.expiryDate < todayIso) return 'expired'
  return 'active'
}

export const createPrescriptionSchema = z
  .object({
    medicineName: z.string().trim().min(2, 'Enter the medicine name.').max(100),
    dosage: z.string().trim().min(1, 'Enter the dosage.').max(100),
    instructions: z.string().trim().max(300),
    prescriber: z.string().trim().min(2, 'Enter the prescriber name.').max(100),
    issuedDate: isoDateSchema,
    expiryDate: z.union([isoDateSchema, z.literal('')]),
    refillsRemaining: z.coerce.number().int().min(0).max(99),
    notes: z.string().trim().max(500),
  })
  .refine((value) => value.expiryDate === '' || value.expiryDate >= value.issuedDate, {
    message: 'Expiry date must be on or after the issue date.',
    path: ['expiryDate'],
  })

export type CreatePrescriptionInput = z.infer<typeof createPrescriptionSchema>

export const updatePrescriptionSchema = z.object({
  status: z.enum(PRESCRIPTION_STATUSES),
})
