import { z } from "zod";

export const insertGuestSchema = z.object({
  name: z.string().min(1, "Name is required"),
  phone: z.string().min(1, "Phone is required"),
  photoUrl: z.string().optional(),
});

export const insertHomeownerSchema = z.object({
  name: z.string().min(1, "Name is required"),
  username: z.string().min(1, "Username is required"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  address: z.string().min(1, "Address is required"),
  phone: z.string().min(1, "Phone is required"),
});

export const insertVisitRequestSchema = z.object({
  guestId: z.string().min(1, "Guest ID is required"),
  homeownerId: z.string().min(1, "Homeowner ID is required"),
  purpose: z.string().min(1, "Purpose is required"),
  scheduledTime: z.string().transform((str) => new Date(str)),
  status: z.enum(['pending', 'approved', 'rejected']).default('pending'),
});

export const insertNotificationSchema = z.object({
  userId: z.string().min(1, "User ID is required"),
  userType: z.enum(['homeowner', 'security']),
  visitRequestId: z.string().optional(),
  title: z.string().min(1, "Title is required"),
  message: z.string().min(1, "Message is required"),
  type: z.enum(['request', 'approved', 'rejected', 'info']),
});

export type InsertGuest = z.infer<typeof insertGuestSchema>;
export type InsertHomeowner = z.infer<typeof insertHomeownerSchema>;
export type InsertVisitRequest = z.infer<typeof insertVisitRequestSchema>;
export type InsertNotification = z.infer<typeof insertNotificationSchema>;