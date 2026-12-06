import { date, index, integer, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core'

export const appointmentRequests = pgTable('appointment_requests', {
  id: uuid().primaryKey().defaultRandom(),
  userId: text('userId').notNull(),
  patientName: text('patient_name').notNull(),
  email: text().notNull(),
  phone: text(),
  provider: text().notNull(),
  appointmentType: text('appointment_type').notNull().default('Annual wellness visit'),
  preferredDate: date('preferred_date', { mode: 'string' }).notNull(),
  preferredTime: text('preferred_time').notNull(),
  reason: text(),
  status: text().notNull().default('pending'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const prescriptions = pgTable(
  'prescriptions',
  {
    id: uuid().primaryKey().defaultRandom(),
    userId: text('userId').notNull(),
    medicineName: text('medicine_name').notNull(),
    dosage: text().notNull(),
    instructions: text(),
    prescriber: text().notNull(),
    issuedDate: date('issued_date', { mode: 'string' }).notNull(),
    expiryDate: date('expiry_date', { mode: 'string' }),
    refillsRemaining: integer('refills_remaining').notNull().default(0),
    status: text().notNull().default('active'),
    notes: text(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index('prescriptions_user_id_idx').on(table.userId)],
)
