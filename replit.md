# Visitor Management System

## Overview

This is a comprehensive visitor management system built for residential buildings or communities. The application features separate interfaces for security personnel and homeowners with real-time notifications and approval workflows. Security officers can register guests with photo capture, while homeowners receive instant notifications to approve or reject visitor requests. The system includes automated guest data cleanup and complete visit tracking capabilities.

## Recent Changes (August 4, 2025)

✓ **Database Reset & Account Creation**: Completely reset database tables for fresh account creation
✓ **Persistent Login Sessions**: Implemented localStorage-based session persistence to keep users logged in until logout
✓ **Dark/Light Theme Toggle**: Added theme switcher with persistent preferences across sessions
✓ **Real-time Request System**: Enhanced guest registration to send instant notifications to homeowners
✓ **Enhanced Camera Integration**: Improved photo capture functionality with proper error handling and user feedback
✓ **Real-time Notifications**: Implemented comprehensive notification system with instant updates every 5 seconds
✓ **Account Synchronization**: Ensured new accounts sync properly between security and homeowner interfaces
✓ **Mobile Responsiveness**: Added mobile-first CSS with touch-friendly buttons and responsive layouts
✓ **Enhanced Organization**: Improved website structure with better navigation and user experience

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **UI Library**: Shadcn/ui components built on Radix UI primitives
- **Styling**: Tailwind CSS with custom CSS variables for theming
- **State Management**: TanStack Query (React Query) for server state management + React useState for app routing
- **Routing**: Custom state-based routing system with separate user flows
- **Form Handling**: React Hook Form with Zod validation schemas
- **User Interfaces**: Separate dashboards for security staff and homeowners with role-based access

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **API Design**: RESTful endpoints with proper HTTP status codes
- **File Handling**: Multer middleware for photo uploads with 5MB size limits
- **Error Handling**: Centralized error middleware with structured error responses
- **Logging**: Custom request/response logging with duration tracking
- **Development**: Hot module replacement via Vite middleware in development mode

### Database Layer
- **ORM**: Drizzle ORM with TypeScript schema definitions
- **Database**: PostgreSQL via Neon serverless connection
- **Schema**: Four main entities - homeowners, guests, visit requests, and notifications with proper relationships
- **Migrations**: Database migrations managed through Drizzle Kit
- **Connection Pooling**: Connection pooling via Neon's serverless driver
- **Notifications**: Real-time notification system with read/unread status tracking

### Authentication & Security
- **Password Hashing**: Bcrypt for secure password storage with authentication endpoints
- **Role-based Access**: Separate login flows for security staff and homeowners
- **File Security**: Image-only upload validation with MIME type checking
- **Input Validation**: Zod schemas for runtime type checking
- **Demo Credentials**: Security (security/security123), Homeowners (jsmith, mjohnson, rgarcia/password123)

### File Management
- **Photo Storage**: Local file system storage in uploads directory
- **File Serving**: Static file serving via Express for uploaded images
- **Image Processing**: Client-side photo capture using browser MediaDevices API
- **Cleanup**: Automated old guest record cleanup via cron jobs

### Real-time Features
- **Ultra-fast Updates**: Automatic data refetching (security: 5s for requests, homeowners: 5s for notifications)
- **Instant Status Updates**: Real-time status updates for visit request approvals/rejections with immediate notifications
- **Comprehensive Notification System**: Full notification panel with unread badges, detailed request views, and notification history
- **Toast Notifications**: User feedback via toast notifications for all actions with success/error states
- **Cross-app Communication**: Instant notifications sent between security and homeowner interfaces
- **Session Persistence**: User sessions persist across page refreshes until explicit logout
- **Theme Persistence**: Dark/light theme preferences saved across sessions

### Scheduled Tasks
- **Guest Cleanup**: Daily automated cleanup of old guest records at 2 AM
- **Cron Jobs**: Node-cron for scheduled task management

## External Dependencies

### Core Framework Dependencies
- **@neondatabase/serverless**: Serverless PostgreSQL database connection
- **drizzle-orm**: TypeScript ORM for database operations
- **express**: Web application framework for Node.js
- **react**: Frontend UI library
- **@tanstack/react-query**: Server state management

### UI Component Libraries
- **@radix-ui/react-***: Headless UI components for accessibility
- **lucide-react**: Icon library for consistent iconography
- **tailwindcss**: Utility-first CSS framework
- **class-variance-authority**: Utility for managing component variants

### Utility Libraries
- **multer**: File upload handling middleware
- **bcrypt**: Password hashing and comparison
- **node-cron**: Scheduled task execution
- **date-fns**: Date formatting and manipulation
- **zod**: Runtime schema validation
- **clsx & tailwind-merge**: CSS class merging utilities

### Development Tools
- **vite**: Build tool and development server
- **typescript**: Static type checking
- **@replit/vite-plugin-runtime-error-modal**: Development error overlay
- **@replit/vite-plugin-cartographer**: Replit-specific development tooling

### Database Tools
- **drizzle-kit**: Database migration and schema management
- **connect-pg-simple**: PostgreSQL session store for Express