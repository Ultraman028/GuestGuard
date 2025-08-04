import { 
  homeowners, 
  guests, 
  visitRequests,
  notifications,
  type Homeowner, 
  type Guest,
  type VisitRequest,
  type Notification,
  type VisitRequestWithRelations,
  type NotificationWithRelations,
  type InsertHomeowner,
  type InsertGuest,
  type InsertVisitRequest,
  type InsertNotification
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, lt, sql } from "drizzle-orm";
import bcrypt from "bcrypt";

export interface IStorage {
  // Homeowner methods
  getHomeowner(id: string): Promise<Homeowner | undefined>;
  getHomeownerByUsername(username: string): Promise<Homeowner | undefined>;
  createHomeowner(homeowner: InsertHomeowner): Promise<Homeowner>;
  getAllHomeowners(): Promise<Homeowner[]>;
  authenticateHomeowner(username: string, password: string): Promise<Homeowner | null>;

  // Guest methods
  getGuest(id: string): Promise<Guest | undefined>;
  createGuest(guest: InsertGuest): Promise<Guest>;
  cleanupOldGuests(): Promise<void>;

  // Visit request methods
  createVisitRequest(request: InsertVisitRequest): Promise<VisitRequest>;
  getVisitRequest(id: string): Promise<VisitRequestWithRelations | undefined>;
  getAllVisitRequests(): Promise<VisitRequestWithRelations[]>;
  updateVisitRequestStatus(id: string, status: string, rejectionReason?: string): Promise<VisitRequest>;
  getPendingRequests(): Promise<VisitRequestWithRelations[]>;
  getRequestsByHomeowner(homeownerId: string): Promise<VisitRequestWithRelations[]>;
  getVisitRequestsByHomeowner(homeownerId: string): Promise<VisitRequestWithRelations[]>;
  getVisitHistory(): Promise<VisitRequestWithRelations[]>;
  updateCheckinTime(id: string): Promise<VisitRequest>;
  updateCheckoutTime(id: string): Promise<VisitRequest>;

  // Notification methods
  createNotification(notification: InsertNotification): Promise<Notification>;
  getNotificationsByUser(userId: string, userType: string): Promise<NotificationWithRelations[]>;
  getNotificationsByUserId(userId: string): Promise<NotificationWithRelations[]>;
  getUnreadNotificationCount(userId: string, userType: string): Promise<number>;
  markNotificationAsRead(id: string): Promise<void>;
  markAllNotificationsAsRead(userId: string, userType: string): Promise<void>;

  // Database management
  clearAllData(): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getHomeowner(id: string): Promise<Homeowner | undefined> {
    const [homeowner] = await db.select().from(homeowners).where(eq(homeowners.id, id));
    return homeowner || undefined;
  }

  async getHomeownerByUsername(username: string): Promise<Homeowner | undefined> {
    const [homeowner] = await db.select().from(homeowners).where(eq(homeowners.username, username));
    return homeowner || undefined;
  }

  async createHomeowner(insertHomeowner: InsertHomeowner): Promise<Homeowner> {
    const [homeowner] = await db
      .insert(homeowners)
      .values(insertHomeowner)
      .returning();
    return homeowner;
  }

  async getAllHomeowners(): Promise<Homeowner[]> {
    return await db.select().from(homeowners);
  }

  async authenticateHomeowner(username: string, password: string): Promise<Homeowner | null> {
    const [homeowner] = await db.select().from(homeowners).where(eq(homeowners.username, username));
    
    if (!homeowner) {
      return null;
    }

    const isValidPassword = await bcrypt.compare(password, homeowner.password);
    if (!isValidPassword) {
      return null;
    }

    return homeowner;
  }

  async getGuest(id: string): Promise<Guest | undefined> {
    const [guest] = await db.select().from(guests).where(eq(guests.id, id));
    return guest || undefined;
  }

  async createGuest(insertGuest: InsertGuest): Promise<Guest> {
    const [guest] = await db
      .insert(guests)
      .values(insertGuest)
      .returning();
    return guest;
  }

  async cleanupOldGuests(): Promise<void> {
    const twoMonthsAgo = new Date();
    twoMonthsAgo.setMonth(twoMonthsAgo.getMonth() - 2);

    // Delete old guests and their associated visit requests
    await db.delete(visitRequests).where(
      eq(visitRequests.guestId, 
        sql`(SELECT id FROM ${guests} WHERE created_at < ${twoMonthsAgo})`
      )
    );
    
    await db.delete(guests).where(lt(guests.createdAt, twoMonthsAgo));
  }

  async clearAllData(): Promise<void> {
    // Delete in order to respect foreign key constraints
    await db.delete(notifications);
    await db.delete(visitRequests);
    await db.delete(guests);
    await db.delete(homeowners);
  }

  async createVisitRequest(insertRequest: InsertVisitRequest): Promise<VisitRequest> {
    const [request] = await db
      .insert(visitRequests)
      .values(insertRequest)
      .returning();
    return request;
  }

  async getVisitRequest(id: string): Promise<VisitRequestWithRelations | undefined> {
    const [request] = await db
      .select()
      .from(visitRequests)
      .leftJoin(guests, eq(visitRequests.guestId, guests.id))
      .leftJoin(homeowners, eq(visitRequests.homeownerId, homeowners.id))
      .where(eq(visitRequests.id, id));

    if (!request || !request.guests || !request.homeowners) {
      return undefined;
    }

    return {
      ...request.visit_requests,
      guest: request.guests,
      homeowner: request.homeowners,
    };
  }

  async updateVisitRequestStatus(id: string, status: string, rejectionReason?: string): Promise<VisitRequest> {
    const [request] = await db
      .update(visitRequests)
      .set({
        status,
        rejectionReason,
        respondedAt: new Date(),
      })
      .where(eq(visitRequests.id, id))
      .returning();
    return request;
  }

  async getPendingRequests(): Promise<VisitRequestWithRelations[]> {
    const requests = await db
      .select()
      .from(visitRequests)
      .leftJoin(guests, eq(visitRequests.guestId, guests.id))
      .leftJoin(homeowners, eq(visitRequests.homeownerId, homeowners.id))
      .where(eq(visitRequests.status, "pending"))
      .orderBy(desc(visitRequests.requestedAt));

    return requests.map(request => ({
      ...request.visit_requests,
      guest: request.guests!,
      homeowner: request.homeowners!,
    }));
  }

  async getAllVisitRequests(): Promise<VisitRequestWithRelations[]> {
    const requests = await db
      .select()
      .from(visitRequests)
      .leftJoin(guests, eq(visitRequests.guestId, guests.id))
      .leftJoin(homeowners, eq(visitRequests.homeownerId, homeowners.id))
      .orderBy(desc(visitRequests.requestedAt));

    return requests.map(request => ({
      ...request.visit_requests,
      guest: request.guests!,
      homeowner: request.homeowners!,
    }));
  }

  async getVisitRequestsByHomeowner(homeownerId: string): Promise<VisitRequestWithRelations[]> {
    const requests = await db
      .select()
      .from(visitRequests)
      .leftJoin(guests, eq(visitRequests.guestId, guests.id))
      .leftJoin(homeowners, eq(visitRequests.homeownerId, homeowners.id))
      .where(eq(visitRequests.homeownerId, homeownerId))
      .orderBy(desc(visitRequests.requestedAt));

    return requests.map(request => ({
      ...request.visit_requests,
      guest: request.guests!,
      homeowner: request.homeowners!,
    }));
  }

  async getRequestsByHomeowner(homeownerId: string): Promise<VisitRequestWithRelations[]> {
    const requests = await db
      .select()
      .from(visitRequests)
      .leftJoin(guests, eq(visitRequests.guestId, guests.id))
      .leftJoin(homeowners, eq(visitRequests.homeownerId, homeowners.id))
      .where(eq(visitRequests.homeownerId, homeownerId))
      .orderBy(desc(visitRequests.requestedAt));

    return requests.map(request => ({
      ...request.visit_requests,
      guest: request.guests!,
      homeowner: request.homeowners!,
    }));
  }

  async getVisitHistory(): Promise<VisitRequestWithRelations[]> {
    const requests = await db
      .select()
      .from(visitRequests)
      .leftJoin(guests, eq(visitRequests.guestId, guests.id))
      .leftJoin(homeowners, eq(visitRequests.homeownerId, homeowners.id))
      .orderBy(desc(visitRequests.requestedAt));

    return requests.map(request => ({
      ...request.visit_requests,
      guest: request.guests!,
      homeowner: request.homeowners!,
    }));
  }

  async updateCheckinTime(id: string): Promise<VisitRequest> {
    const [request] = await db
      .update(visitRequests)
      .set({ checkinAt: new Date() })
      .where(eq(visitRequests.id, id))
      .returning();
    return request;
  }

  async updateCheckoutTime(id: string): Promise<VisitRequest> {
    const [request] = await db
      .update(visitRequests)
      .set({ checkoutAt: new Date() })
      .where(eq(visitRequests.id, id))
      .returning();
    return request;
  }

  // Notification methods
  async createNotification(insertNotification: InsertNotification): Promise<Notification> {
    const [notification] = await db
      .insert(notifications)
      .values(insertNotification)
      .returning();
    return notification;
  }

  async getNotificationsByUserId(userId: string): Promise<NotificationWithRelations[]> {
    const results = await db
      .select()
      .from(notifications)
      .leftJoin(visitRequests, eq(notifications.visitRequestId, visitRequests.id))
      .leftJoin(guests, eq(visitRequests.guestId, guests.id))
      .leftJoin(homeowners, eq(visitRequests.homeownerId, homeowners.id))
      .where(eq(notifications.userId, userId))
      .orderBy(desc(notifications.createdAt));

    return results.map(result => ({
      ...result.notifications,
      visitRequest: result.visit_requests ? {
        ...result.visit_requests,
        guest: result.guests!,
        homeowner: result.homeowners!,
      } : undefined,
    }));
  }

  async getNotificationsByUser(userId: string, userType: string): Promise<NotificationWithRelations[]> {
    const results = await db
      .select()
      .from(notifications)
      .leftJoin(visitRequests, eq(notifications.visitRequestId, visitRequests.id))
      .leftJoin(guests, eq(visitRequests.guestId, guests.id))
      .leftJoin(homeowners, eq(visitRequests.homeownerId, homeowners.id))
      .where(and(
        eq(notifications.userId, userId),
        eq(notifications.userType, userType)
      ))
      .orderBy(desc(notifications.createdAt));

    return results.map(result => ({
      ...result.notifications,
      visitRequest: result.visit_requests ? {
        ...result.visit_requests,
        guest: result.guests!,
        homeowner: result.homeowners!,
      } : undefined,
    }));
  }

  async getUnreadNotificationCount(userId: string, userType: string): Promise<number> {
    const result = await db
      .select({ count: sql<number>`count(*)` })
      .from(notifications)
      .where(and(
        eq(notifications.userId, userId),
        eq(notifications.userType, userType),
        eq(notifications.isRead, false)
      ));
    
    return result[0]?.count || 0;
  }

  async markNotificationAsRead(id: string): Promise<void> {
    await db
      .update(notifications)
      .set({ isRead: true })
      .where(eq(notifications.id, id));
  }

  async markAllNotificationsAsRead(userId: string, userType: string): Promise<void> {
    await db
      .update(notifications)
      .set({ isRead: true })
      .where(and(
        eq(notifications.userId, userId),
        eq(notifications.userType, userType)
      ));
  }
}

export const storage = new DatabaseStorage();
