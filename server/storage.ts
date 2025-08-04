import { 
  homeowners, 
  guests, 
  visitRequests,
  type Homeowner, 
  type Guest,
  type VisitRequest,
  type VisitRequestWithRelations,
  type InsertHomeowner,
  type InsertGuest,
  type InsertVisitRequest
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, lt, sql } from "drizzle-orm";

export interface IStorage {
  // Homeowner methods
  getHomeowner(id: string): Promise<Homeowner | undefined>;
  getHomeownerByUsername(username: string): Promise<Homeowner | undefined>;
  createHomeowner(homeowner: InsertHomeowner): Promise<Homeowner>;
  getAllHomeowners(): Promise<Homeowner[]>;

  // Guest methods
  getGuest(id: string): Promise<Guest | undefined>;
  createGuest(guest: InsertGuest): Promise<Guest>;
  cleanupOldGuests(): Promise<void>;

  // Visit request methods
  createVisitRequest(request: InsertVisitRequest): Promise<VisitRequest>;
  getVisitRequest(id: string): Promise<VisitRequestWithRelations | undefined>;
  updateVisitRequestStatus(id: string, status: string, rejectionReason?: string): Promise<VisitRequest>;
  getPendingRequests(): Promise<VisitRequestWithRelations[]>;
  getRequestsByHomeowner(homeownerId: string): Promise<VisitRequestWithRelations[]>;
  getVisitHistory(): Promise<VisitRequestWithRelations[]>;
  updateCheckinTime(id: string): Promise<VisitRequest>;
  updateCheckoutTime(id: string): Promise<VisitRequest>;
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
}

export const storage = new DatabaseStorage();
