import type { Express } from "express";
import express from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertGuestSchema, insertVisitRequestSchema, insertHomeownerSchema, insertNotificationSchema } from "@shared/schema";
import multer from "multer";
import path from "path";
import fs from "fs";
import cron from "node-cron";
import bcrypt from "bcrypt";

// Setup multer for file uploads
const uploadDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const upload = multer({
  dest: uploadDir,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are allowed"));
    }
  },
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Serve uploaded files
  app.use("/uploads", express.static(uploadDir));

  // Schedule cleanup job - runs daily at 2 AM
  cron.schedule("0 2 * * *", async () => {
    try {
      await storage.cleanupOldGuests();
      console.log("Guest cleanup completed successfully");
    } catch (error) {
      console.error("Guest cleanup failed:", error);
    }
  });

  // Authentication routes
  app.post("/api/auth/homeowner/login", async (req, res) => {
    try {
      const { username, password } = req.body;
      const homeowner = await storage.authenticateHomeowner(username, password);
      
      if (!homeowner) {
        return res.status(401).json({ message: "Invalid credentials" });
      }
      
      // Remove password from response
      const { password: _, ...homeownerData } = homeowner;
      res.json(homeownerData);
    } catch (error) {
      res.status(500).json({ message: "Authentication failed" });
    }
  });

  // Homeowner routes
  app.get("/api/homeowners", async (req, res) => {
    try {
      const homeowners = await storage.getAllHomeowners();
      res.json(homeowners);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch homeowners" });
    }
  });

  app.post("/api/homeowners", async (req, res) => {
    try {
      const parsed = insertHomeownerSchema.parse(req.body);
      const hashedPassword = await bcrypt.hash(parsed.password, 10);
      const homeowner = await storage.createHomeowner({
        ...parsed,
        password: hashedPassword,
      });
      res.json(homeowner);
    } catch (error) {
      res.status(400).json({ message: "Invalid homeowner data" });
    }
  });

  // Guest routes
  app.post("/api/guests", upload.single("photo"), async (req, res) => {
    try {
      const { name, phone } = req.body;
      const parsed = insertGuestSchema.parse({
        name,
        phone,
        photoUrl: req.file ? `/uploads/${req.file.filename}` : undefined,
      });
      
      const guest = await storage.createGuest(parsed);
      res.json(guest);
    } catch (error) {
      res.status(400).json({ message: "Invalid guest data" });
    }
  });

  // Visit request routes
  app.post("/api/visit-requests", async (req, res) => {
    try {
      const parsed = insertVisitRequestSchema.parse(req.body);
      const request = await storage.createVisitRequest(parsed);
      
      // Create notification for homeowner
      await storage.createNotification({
        userId: parsed.homeownerId,
        userType: "homeowner",
        visitRequestId: request.id,
        title: "New Guest Request",
        message: `You have a new guest visit request. Please review and approve or reject.`,
        type: "request",
      });

      res.json(request);
    } catch (error) {
      res.status(400).json({ message: "Invalid visit request data" });
    }
  });

  app.get("/api/visit-requests/pending", async (req, res) => {
    try {
      const requests = await storage.getPendingRequests();
      res.json(requests);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch pending requests" });
    }
  });

  app.get("/api/visit-requests/history", async (req, res) => {
    try {
      const requests = await storage.getVisitHistory();
      res.json(requests);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch visit history" });
    }
  });

  app.get("/api/visit-requests/homeowner/:homeownerId", async (req, res) => {
    try {
      const { homeownerId } = req.params;
      const requests = await storage.getRequestsByHomeowner(homeownerId);
      res.json(requests);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch homeowner requests" });
    }
  });

  app.patch("/api/visit-requests/:id/status", async (req, res) => {
    try {
      const { id } = req.params;
      const { status, rejectionReason } = req.body;
      
      if (!["approved", "rejected"].includes(status)) {
        return res.status(400).json({ message: "Invalid status" });
      }

      const request = await storage.updateVisitRequestStatus(id, status, rejectionReason);
      
      // Create notification for security
      const notificationMessage = status === "approved" 
        ? `Guest request approved. You may allow the visitor to enter.`
        : `Guest request rejected${rejectionReason ? `: ${rejectionReason}` : '. Please inform the visitor.'}`;

      await storage.createNotification({
        userId: "security",
        userType: "security",
        visitRequestId: id,
        title: status === "approved" ? "Request Approved" : "Request Rejected",
        message: notificationMessage,
        type: status,
      });

      res.json(request);
    } catch (error) {
      res.status(500).json({ message: "Failed to update request status" });
    }
  });

  app.patch("/api/visit-requests/:id/checkin", async (req, res) => {
    try {
      const { id } = req.params;
      const request = await storage.updateCheckinTime(id);
      res.json(request);
    } catch (error) {
      res.status(500).json({ message: "Failed to update checkin time" });
    }
  });

  app.patch("/api/visit-requests/:id/checkout", async (req, res) => {
    try {
      const { id } = req.params;
      const request = await storage.updateCheckoutTime(id);
      res.json(request);
    } catch (error) {
      res.status(500).json({ message: "Failed to update checkout time" });
    }
  });

  // Notification routes
  app.get("/api/notifications/:userId/:userType", async (req, res) => {
    try {
      const { userId, userType } = req.params;
      const notifications = await storage.getNotificationsByUser(userId, userType);
      res.json(notifications);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch notifications" });
    }
  });

  app.get("/api/notifications/:userId/:userType/count", async (req, res) => {
    try {
      const { userId, userType } = req.params;
      const count = await storage.getUnreadNotificationCount(userId, userType);
      res.json({ count });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch notification count" });
    }
  });

  app.get("/api/notifications/:userId", async (req, res) => {
    try {
      const { userId } = req.params;
      const notifications = await storage.getNotificationsByUserId(userId);
      res.json(notifications);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch notifications" });
    }
  });

  app.patch("/api/notifications/:id/read", async (req, res) => {
    try {
      const { id } = req.params;
      const notification = await storage.markNotificationAsRead(id);
      res.json(notification);
    } catch (error) {
      res.status(500).json({ message: "Failed to mark notification as read" });
    }
  });

  app.patch("/api/notifications/:id/read", async (req, res) => {
    try {
      const { id } = req.params;
      await storage.markNotificationAsRead(id);
      res.json({ message: "Notification marked as read" });
    } catch (error) {
      res.status(500).json({ message: "Failed to mark notification as read" });
    }
  });

  app.patch("/api/notifications/:userId/:userType/read-all", async (req, res) => {
    try {
      const { userId, userType } = req.params;
      await storage.markAllNotificationsAsRead(userId, userType);
      res.json({ message: "All notifications marked as read" });
    } catch (error) {
      res.status(500).json({ message: "Failed to mark notifications as read" });
    }
  });

  // Manual cleanup endpoint
  app.post("/api/cleanup", async (req, res) => {
    try {
      await storage.cleanupOldGuests();
      res.json({ message: "Cleanup completed successfully" });
    } catch (error) {
      res.status(500).json({ message: "Cleanup failed" });
    }
  });

  // Clear all database data
  app.post("/api/clear-database", async (req, res) => {
    try {
      await storage.clearAllData();
      res.json({ message: "Database cleared successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to clear database" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
