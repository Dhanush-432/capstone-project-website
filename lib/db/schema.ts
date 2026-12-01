import { boolean, date, integer, pgTable, smallint, text, timestamp, unique, uuid } from 'drizzle-orm/pg-core'

export const user = pgTable('user', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  emailVerified: boolean('emailVerified').notNull().default(false),
  image: text('image'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
  role: text('role').notNull().default('USER'),
})

export const session = pgTable('session', {
  id: text('id').primaryKey(),
  expiresAt: timestamp('expiresAt').notNull(),
  token: text('token').notNull().unique(),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
  ipAddress: text('ipAddress'),
  userAgent: text('userAgent'),
  userId: text('userId').notNull().references(() => user.id, { onDelete: 'cascade' }),
})

export const account = pgTable('account', {
  id: text('id').primaryKey(),
  accountId: text('accountId').notNull(),
  providerId: text('providerId').notNull(),
  userId: text('userId').notNull().references(() => user.id, { onDelete: 'cascade' }),
  accessToken: text('accessToken'),
  refreshToken: text('refreshToken'),
  idToken: text('idToken'),
  accessTokenExpiresAt: timestamp('accessTokenExpiresAt'),
  refreshTokenExpiresAt: timestamp('refreshTokenExpiresAt'),
  scope: text('scope'),
  password: text('password'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
})

export const verification = pgTable('verification', {
  id: text('id').primaryKey(),
  identifier: text('identifier').notNull(),
  value: text('value').notNull(),
  expiresAt: timestamp('expiresAt').notNull(),
  createdAt: timestamp('createdAt').defaultNow(),
  updatedAt: timestamp('updatedAt').defaultNow(),
})

export const medicines = pgTable('medicines', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: text('userId').notNull(),
  name: text('name').notNull(),
  strength: text('strength').notNull(),
  form: text('form').notNull(),
  frequency: smallint('frequency').notNull(),
  stock: integer('stock').notNull().default(0),
  times: text('times').array().notNull().default([]),
  createdAt: timestamp('createdAt', { withTimezone: true }).notNull().defaultNow(),
})

export const doseLogs = pgTable('dose_logs', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: text('userId').notNull(),
  medicineId: uuid('medicineId').notNull(),
  scheduledDate: date('scheduledDate', { mode: 'string' }).notNull(),
  scheduledTime: text('scheduledTime').notNull(),
  status: text('status').notNull(),
  recordedAt: timestamp('recordedAt', { withTimezone: true }).notNull().defaultNow(),
}, (table) => [
  unique().on(table.userId, table.medicineId, table.scheduledDate, table.scheduledTime),
])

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
