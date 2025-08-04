import { sql, relations } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, boolean, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const homeowners = pgTable("homeowners", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  name: text("name").notNull(),
  apartment: text("apartment").notNull(),
  phone: text("phone").notNull(),
  email: text("email"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const guests = pgTable("guests", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  photoUrl: text("photo_url"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const visitRequests = pgTable("visit_requests", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  guestId: varchar("guest_id").notNull().references(() => guests.id),
  homeownerId: varchar("homeowner_id").notNull().references(() => homeowners.id),
  purpose: text("purpose"),
  status: text("status").notNull().default("pending"), // pending, approved, rejected
  rejectionReason: text("rejection_reason"),
  requestedAt: timestamp("requested_at").defaultNow().notNull(),
  respondedAt: timestamp("responded_at"),
  checkinAt: timestamp("checkin_at"),
  checkoutAt: timestamp("checkout_at"),
  securityOfficer: text("security_officer"),
});

export const notifications = pgTable("notifications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(), // homeowner ID or 'security'
  userType: text("user_type").notNull(), // 'homeowner' or 'security'
  visitRequestId: varchar("visit_request_id").references(() => visitRequests.id),
  title: text("title").notNull(),
  message: text("message").notNull(),
  type: text("type").notNull(), // 'request', 'approval', 'rejection'
  isRead: boolean("is_read").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const homeownersRelations = relations(homeowners, ({ many }) => ({
  visitRequests: many(visitRequests),
}));

export const guestsRelations = relations(guests, ({ many }) => ({
  visitRequests: many(visitRequests),
}));

export const visitRequestsRelations = relations(visitRequests, ({ one, many }) => ({
  guest: one(guests, {
    fields: [visitRequests.guestId],
    references: [guests.id],
  }),
  homeowner: one(homeowners, {
    fields: [visitRequests.homeownerId],
    references: [homeowners.id],
  }),
  notifications: many(notifications),
}));

export const notificationsRelations = relations(notifications, ({ one }) => ({
  visitRequest: one(visitRequests, {
    fields: [notifications.visitRequestId],
    references: [visitRequests.id],
  }),
}));

export const insertHomeownerSchema = createInsertSchema(homeowners).omit({
  id: true,
  createdAt: true,
});

export const insertGuestSchema = createInsertSchema(guests).omit({
  id: true,
  createdAt: true,
});

export const insertVisitRequestSchema = createInsertSchema(visitRequests).omit({
  id: true,
  requestedAt: true,
  respondedAt: true,
  checkinAt: true,
  checkoutAt: true,
});

export const insertNotificationSchema = createInsertSchema(notifications).omit({
  id: true,
  createdAt: true,
});

export type InsertHomeowner = z.infer<typeof insertHomeownerSchema>;
export type InsertGuest = z.infer<typeof insertGuestSchema>;
export type InsertVisitRequest = z.infer<typeof insertVisitRequestSchema>;
export type InsertNotification = z.infer<typeof insertNotificationSchema>;

export type Homeowner = typeof homeowners.$inferSelect;
export type Guest = typeof guests.$inferSelect;
export type VisitRequest = typeof visitRequests.$inferSelect;
export type Notification = typeof notifications.$inferSelect;

export type VisitRequestWithRelations = VisitRequest & {
  guest: Guest;
  homeowner: Homeowner;
};

export type NotificationWithRelations = Notification & {
  visitRequest?: VisitRequestWithRelations;
};
