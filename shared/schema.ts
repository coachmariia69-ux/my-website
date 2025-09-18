import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, boolean, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Services offered
export const services = pgTable("services", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  squareId: text("square_id"), // Square catalog item ID
  variationId: text("variation_id"), // Square variation ID (for different pricing tiers)
  source: text("source").notNull().default('local'), // 'square' | 'local'
  title: text("title").notNull(),
  description: text("description").notNull(),
  price: integer("price").notNull(), // Price in cents
  duration: integer("duration").notNull(), // Duration in minutes
  features: jsonb("features").$type<string[]>().notNull().default(sql`'[]'::jsonb`),
  isPopular: boolean("is_popular").default(false),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").default(sql`now()`),
});

// Bookings/appointments
export const bookings = pgTable("bookings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  serviceId: varchar("service_id").references(() => services.id).notNull(),
  clientName: text("client_name").notNull(),
  clientEmail: text("client_email").notNull(),
  clientPhone: text("client_phone"),
  appointmentDate: timestamp("appointment_date").notNull(),
  durationMinutes: integer("duration_minutes").notNull(), // Store duration for atomic conflict checking
  notes: text("notes"),
  status: text("status").default("pending"), // pending, confirmed, cancelled, completed
  squareBookingId: text("square_booking_id"),
  squarePaymentId: text("square_payment_id"),
  totalAmount: integer("total_amount").notNull(), // Amount in cents
  createdAt: timestamp("created_at").default(sql`now()`),
});

// Events (like Friday group events)
export const events = pgTable("events", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  description: text("description").notNull(),
  eventDate: timestamp("event_date").notNull(),
  duration: integer("duration").notNull(), // Duration in minutes
  price: integer("price").notNull(), // Price in cents
  maxParticipants: integer("max_participants").default(10),
  currentParticipants: integer("current_participants").default(0),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").default(sql`now()`),
});

// Event bookings
export const eventBookings = pgTable("event_bookings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  eventId: varchar("event_id").references(() => events.id).notNull(),
  clientName: text("client_name").notNull(),
  clientEmail: text("client_email").notNull(),
  clientPhone: text("client_phone"),
  status: text("status").default("pending"), // pending, confirmed, cancelled
  squarePaymentId: text("square_payment_id"),
  createdAt: timestamp("created_at").default(sql`now()`),
});

// Contact form submissions
export const contacts = pgTable("contacts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  email: text("email").notNull(),
  subject: text("subject"),
  message: text("message").notNull(),
  status: text("status").default("new"), // new, responded, closed
  createdAt: timestamp("created_at").default(sql`now()`),
});

// Availability settings (global scheduling configuration)
export const availabilitySettings = pgTable("availability_settings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  timeZone: text("time_zone").notNull().default("America/New_York"),
  slotInterval: integer("slot_interval").notNull().default(30), // Minutes between available slots
  bufferBeforeMin: integer("buffer_before_min").notNull().default(15), // Buffer before appointments
  bufferAfterMin: integer("buffer_after_min").notNull().default(15), // Buffer after appointments
  leadTimeHours: integer("lead_time_hours").notNull().default(24), // Minimum hours in advance
  advanceBookingDays: integer("advance_booking_days").notNull().default(30), // Maximum days in advance
  createdAt: timestamp("created_at").default(sql`now()`),
  updatedAt: timestamp("updated_at").default(sql`now()`),
});

// Business hours (weekly schedule)
export const businessHours = pgTable("business_hours", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  weekday: integer("weekday").notNull(), // 0 = Sunday, 1 = Monday, etc.
  startTime: text("start_time").notNull(), // Format: "09:00"
  endTime: text("end_time").notNull(), // Format: "17:00"
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").default(sql`now()`),
});

// Blocked times (vacations, personal appointments, etc.)
export const blockedTimes = pgTable("blocked_times", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(), // e.g., "Vacation", "Personal appointment"
  startTime: timestamp("start_time").notNull(),
  endTime: timestamp("end_time").notNull(),
  allDay: boolean("all_day").notNull().default(false),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").default(sql`now()`),
});

// Webhook events for idempotent processing
export const webhookEvents = pgTable("webhook_events", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  eventId: text("event_id").notNull().unique(), // Square webhook event_id
  eventType: text("event_type").notNull(), // payment.updated, etc.
  processedAt: timestamp("processed_at").default(sql`now()`),
  requestBody: jsonb("request_body"), // Store full webhook payload for debugging
});

// Schema exports
export const insertServiceSchema = createInsertSchema(services).omit({
  id: true,
  createdAt: true,
});

export const insertBookingSchema = createInsertSchema(bookings).omit({
  id: true,
  createdAt: true,
  squareBookingId: true,
  squarePaymentId: true,
  durationMinutes: true, // Backend adds this from service
}).extend({
  appointmentDate: z.coerce.date(), // Convert string dates to Date objects
});

export const insertEventSchema = createInsertSchema(events).omit({
  id: true,
  createdAt: true,
});

export const insertEventBookingSchema = createInsertSchema(eventBookings).omit({
  id: true,
  createdAt: true,
  squarePaymentId: true,
});

export const insertContactSchema = createInsertSchema(contacts).omit({
  id: true,
  createdAt: true,
  status: true,
});

export const insertAvailabilitySettingsSchema = createInsertSchema(availabilitySettings).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertBusinessHoursSchema = createInsertSchema(businessHours).omit({
  id: true,
  createdAt: true,
});

export const insertBlockedTimeSchema = createInsertSchema(blockedTimes).omit({
  id: true,
  createdAt: true,
});

export const insertWebhookEventSchema = createInsertSchema(webhookEvents).omit({
  id: true,
  processedAt: true,
});

// Types
export type Service = typeof services.$inferSelect;
export type InsertService = z.infer<typeof insertServiceSchema>;
export type Booking = typeof bookings.$inferSelect;
export type InsertBooking = z.infer<typeof insertBookingSchema>;
export type Event = typeof events.$inferSelect;
export type InsertEvent = z.infer<typeof insertEventSchema>;
export type EventBooking = typeof eventBookings.$inferSelect;
export type InsertEventBooking = z.infer<typeof insertEventBookingSchema>;
export type Contact = typeof contacts.$inferSelect;
export type InsertContact = z.infer<typeof insertContactSchema>;
export type AvailabilitySettings = typeof availabilitySettings.$inferSelect;
export type InsertAvailabilitySettings = z.infer<typeof insertAvailabilitySettingsSchema>;
export type BusinessHour = typeof businessHours.$inferSelect;
export type InsertBusinessHour = z.infer<typeof insertBusinessHoursSchema>;
export type BlockedTime = typeof blockedTimes.$inferSelect;
export type InsertBlockedTime = z.infer<typeof insertBlockedTimeSchema>;
export type WebhookEvent = typeof webhookEvents.$inferSelect;
export type InsertWebhookEvent = z.infer<typeof insertWebhookEventSchema>;