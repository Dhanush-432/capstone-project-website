import { date, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core'

export const appointmentRequests = pgTable('appointment_requests', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: text('userId').notNull(),
  patientName: text('patient_name').notNull(),
  email: text('email').notNull(),
  phone: text('phone'),
  provider: text('provider').notNull(),
  appointmentType: text('appointment_type').notNull(),
  preferredDate: date('preferred_date', { mode: 'string' }).notNull(),
  preferredTime: text('preferred_time').notNull(),
  reason: text('reason'),
  status: text('status').notNull().default('pending'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})
