import { getDatabase } from './db';
import { ObjectId } from 'mongodb';
import bcrypt from 'bcrypt';

export interface Guest {
  _id?: ObjectId;
  id: string;
  name: string;
  phone: string;
  photoUrl?: string;
  createdAt: Date;
}

export interface Homeowner {
  _id?: ObjectId;
  id: string;
  name: string;
  username: string;
  password: string;
  address: string;
  phone: string;
  createdAt: Date;
}

export interface VisitRequest {
  _id?: ObjectId;
  id: string;
  guestId: string;
  homeownerId: string;
  purpose: string;
  scheduledTime: Date;
  status: 'pending' | 'approved' | 'rejected';
  rejectionReason?: string;
  checkinTime?: Date;
  checkoutTime?: Date;
  createdAt: Date;
  updatedAt: Date;
  guest?: Guest;
  homeowner?: Homeowner;
}

export interface Notification {
  _id?: ObjectId;
  id: string;
  userId: string;
  userType: 'homeowner' | 'security';
  visitRequestId?: string;
  title: string;
  message: string;
  type: 'request' | 'approved' | 'rejected' | 'info';
  isRead: boolean;
  createdAt: Date;
}

function generateId(): string {
  return new ObjectId().toString();
}

export const storage = {
  async createGuest(data: Omit<Guest, 'id' | 'createdAt' | '_id'>): Promise<Guest> {
    const db = await getDatabase();
    const guest: Guest = {
      id: generateId(),
      ...data,
      createdAt: new Date(),
    };

    await db.collection('guests').insertOne(guest);
    return guest;
  },

  async createHomeowner(data: Omit<Homeowner, 'id' | 'createdAt' | '_id'>): Promise<Omit<Homeowner, 'password'>> {
    const db = await getDatabase();
    const homeowner: Homeowner = {
      id: generateId(),
      ...data,
      createdAt: new Date(),
    };

    await db.collection('homeowners').insertOne(homeowner);
    const { password, ...homeownerWithoutPassword } = homeowner;
    return homeownerWithoutPassword;
  },

  async getAllHomeowners(): Promise<Omit<Homeowner, 'password'>[]> {
    const db = await getDatabase();
    const homeowners = await db.collection('homeowners').find({}, { projection: { password: 0 } }).toArray();
    return homeowners.map(h => ({
      id: h.id,
      name: h.name,
      username: h.username,
      address: h.address,
      phone: h.phone,
      createdAt: h.createdAt,
    }));
  },

  async authenticateHomeowner(username: string, password: string): Promise<Homeowner | null> {
    const db = await getDatabase();
    const homeowner = await db.collection('homeowners').findOne({ username });

    if (!homeowner) return null;

    const isValid = await bcrypt.compare(password, homeowner.password);
    if (!isValid) return null;

    return {
      id: homeowner.id,
      name: homeowner.name,
      username: homeowner.username,
      password: homeowner.password,
      address: homeowner.address,
      phone: homeowner.phone,
      createdAt: homeowner.createdAt,
    };
  },

  async createVisitRequest(data: Omit<VisitRequest, 'id' | 'createdAt' | 'updatedAt' | '_id'>): Promise<VisitRequest> {
    const db = await getDatabase();
    const request: VisitRequest = {
      id: generateId(),
      ...data,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    await db.collection('visitRequests').insertOne(request);
    return request;
  },

  async getPendingRequests(): Promise<VisitRequest[]> {
    const db = await getDatabase();
    const requests = await db.collection('visitRequests').find({ status: 'pending' }).sort({ createdAt: -1 }).toArray();

    // Populate guest and homeowner data
    for (const request of requests) {
      const guest = await db.collection('guests').findOne({ id: request.guestId });
      const homeowner = await db.collection('homeowners').findOne({ id: request.homeownerId }, { projection: { password: 0 } });
      request.guest = guest;
      request.homeowner = homeowner;
    }

    return requests;
  },

  async getVisitHistory(): Promise<VisitRequest[]> {
    const db = await getDatabase();
    const requests = await db.collection('visitRequests').find({}).sort({ createdAt: -1 }).toArray();

    // Populate guest and homeowner data
    for (const request of requests) {
      const guest = await db.collection('guests').findOne({ id: request.guestId });
      const homeowner = await db.collection('homeowners').findOne({ id: request.homeownerId }, { projection: { password: 0 } });
      request.guest = guest;
      request.homeowner = homeowner;
    }

    return requests;
  },

  async getRequestsByHomeowner(homeownerId: string): Promise<VisitRequest[]> {
    const db = await getDatabase();
    const requests = await db.collection('visitRequests').find({ homeownerId }).sort({ createdAt: -1 }).toArray();

    // Populate guest data
    for (const request of requests) {
      const guest = await db.collection('guests').findOne({ id: request.guestId });
      request.guest = guest;
    }

    return requests;
  },

  async updateVisitRequestStatus(id: string, status: 'approved' | 'rejected', rejectionReason?: string): Promise<VisitRequest | null> {
    const db = await getDatabase();
    const updateData: any = { status, updatedAt: new Date() };
    if (rejectionReason) {
      updateData.rejectionReason = rejectionReason;
    }

    await db.collection('visitRequests').updateOne({ id }, { $set: updateData });
    const request = await db.collection('visitRequests').findOne({ id });
    return request;
  },

  async updateCheckinTime(id: string): Promise<VisitRequest | null> {
    const db = await getDatabase();
    await db.collection('visitRequests').updateOne(
      { id },
      { $set: { checkinTime: new Date(), updatedAt: new Date() } }
    );
    const request = await db.collection('visitRequests').findOne({ id });
    return request;
  },

  async updateCheckoutTime(id: string): Promise<VisitRequest | null> {
    const db = await getDatabase();
    await db.collection('visitRequests').updateOne(
      { id },
      { $set: { checkoutTime: new Date(), updatedAt: new Date() } }
    );
    const request = await db.collection('visitRequests').findOne({ id });
    return request;
  },

  async createNotification(data: Omit<Notification, 'id' | 'isRead' | 'createdAt' | '_id'>): Promise<Notification> {
    const db = await getDatabase();
    const notification: Notification = {
      id: generateId(),
      ...data,
      isRead: false,
      createdAt: new Date(),
    };

    await db.collection('notifications').insertOne(notification);
    return notification;
  },

  async getNotificationsByUser(userId: string, userType: string): Promise<Notification[]> {
    const db = await getDatabase();
    const notifications = await db.collection('notifications')
      .find({ userId, userType })
      .sort({ createdAt: -1 })
      .toArray();
    return notifications;
  },

  async getNotificationsByUserId(userId: string): Promise<Notification[]> {
    const db = await getDatabase();
    const notifications = await db.collection('notifications')
      .find({ userId })
      .sort({ createdAt: -1 })
      .toArray();
    return notifications;
  },

  async getUnreadNotificationCount(userId: string, userType: string): Promise<number> {
    const db = await getDatabase();
    const count = await db.collection('notifications').countDocuments({
      userId,
      userType,
      isRead: false,
    });
    return count;
  },

  async markNotificationAsRead(id: string): Promise<Notification | null> {
    const db = await getDatabase();
    await db.collection('notifications').updateOne(
      { id },
      { $set: { isRead: true } }
    );
    const notification = await db.collection('notifications').findOne({ id });
    return notification;
  },

  async markAllNotificationsAsRead(userId: string, userType: string): Promise<void> {
    const db = await getDatabase();
    await db.collection('notifications').updateMany(
      { userId, userType },
      { $set: { isRead: true } }
    );
  },

  async cleanupOldGuests(): Promise<void> {
    const db = await getDatabase();
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    await db.collection('guests').deleteMany({
      createdAt: { $lt: thirtyDaysAgo }
    });
  },

  async clearAllData(): Promise<void> {
    const db = await getDatabase();
    await Promise.all([
      db.collection('guests').deleteMany({}),
      db.collection('homeowners').deleteMany({}),
      db.collection('visitRequests').deleteMany({}),
      db.collection('notifications').deleteMany({}),
    ]);
  },
};