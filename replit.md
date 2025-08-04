# Visitor Management System

## Overview

This is a comprehensive visitor management system built for residential buildings or communities. The application allows security personnel to register guests, manage visit requests, and track visitor history. Homeowners can approve or reject visit requests through a dedicated dashboard interface. The system features photo capture capabilities, real-time status updates, and automated guest cleanup functionality.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **UI Library**: Shadcn/ui components built on Radix UI primitives
- **Styling**: Tailwind CSS with custom CSS variables for theming
- **State Management**: TanStack Query (React Query) for server state management
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod validation schemas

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
- **Schema**: Three main entities - homeowners, guests, and visit requests with proper relationships
- **Migrations**: Database migrations managed through Drizzle Kit
- **Connection Pooling**: Connection pooling via Neon's serverless driver

### Authentication & Security
- **Password Hashing**: Bcrypt for secure password storage
- **File Security**: Image-only upload validation with MIME type checking
- **Input Validation**: Zod schemas for runtime type checking
- **Session Management**: Express session handling with PostgreSQL session store

### File Management
- **Photo Storage**: Local file system storage in uploads directory
- **File Serving**: Static file serving via Express for uploaded images
- **Image Processing**: Client-side photo capture using browser MediaDevices API
- **Cleanup**: Automated old guest record cleanup via cron jobs

### Real-time Features
- **Auto-refresh**: Automatic data refetching every 30 seconds for pending requests
- **Status Updates**: Real-time status updates for visit request approvals/rejections
- **Toast Notifications**: User feedback via toast notifications for all actions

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