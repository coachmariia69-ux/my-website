# Intimacy Coaching Website

## Overview

This is a professional website for Mariia, an intimacy coach, built to help women and couples rediscover connection and create lasting harmony in their relationships. The platform provides service booking, event management, and client engagement features with Square payment integration.

The website follows a warm, wellness-focused design approach inspired by premium coaching platforms, featuring a homepage with hero section, services overview, about preview, and testimonials. It includes dedicated pages for services, events, and contact functionality.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript using Vite as the build tool
- **UI Framework**: shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with custom design system featuring warm rose/blush color palette
- **State Management**: TanStack Query for server state management
- **Routing**: Wouter for client-side routing
- **Design System**: Custom theme supporting light/dark modes with wellness-focused aesthetics

### Backend Architecture
- **Runtime**: Node.js with Express.js server
- **API Design**: RESTful API with JSON responses
- **Database ORM**: Drizzle ORM for type-safe database operations
- **Environment**: Development server with hot reloading via Vite integration
- **Error Handling**: Centralized error handling with user-friendly error messages

### Data Storage
- **Primary Database**: PostgreSQL with Neon serverless hosting
- **Schema Design**: 
  - Services table for coaching packages and pricing
  - Bookings table for appointments with client information
  - Events table for Friday group events and workshops
  - Event bookings for group event registrations
  - Contacts table for general inquiries
- **Fallback Strategy**: Mock data providers when database is unavailable

### Payment Integration
- **Payment Processor**: Square API integration for secure payment processing
- **Booking System**: Square Catalog API for service management
- **Environment Support**: Both sandbox and production Square environments
- **Fallback Handling**: Graceful degradation to mock services when Square API is unavailable

### Key Design Decisions
- **Hybrid Data Strategy**: Primary reliance on Square Catalog API with local database fallback ensures service availability even during API outages
- **Type Safety**: Full TypeScript implementation with shared schemas between frontend and backend
- **Responsive Design**: Mobile-first approach with Tailwind's responsive utilities
- **Accessibility**: Radix UI primitives provide WAI-ARIA compliant components
- **Performance**: Vite build system with code splitting and modern JavaScript features

## External Dependencies

### Core Services
- **Square API**: Payment processing, catalog management, and booking system
- **Neon Database**: Serverless PostgreSQL hosting for application data
- **Vercel/Replit**: Hosting platform with automatic deployments

### UI & Design
- **shadcn/ui**: Component library built on Radix UI
- **Tailwind CSS**: Utility-first CSS framework
- **Lucide React**: Icon library for consistent iconography
- **Google Fonts**: Inter and Playfair Display typography

### Development Tools
- **Vite**: Build tool and development server
- **TanStack Query**: Data fetching and caching
- **React Hook Form**: Form state management and validation
- **Zod**: Runtime type validation
- **ESBuild**: Fast JavaScript bundler for production builds

### Business Integrations
- **Square Payments**: Credit card processing and customer management
- **Square Catalog**: Service and pricing management
- **Email Services**: Contact form submissions and booking confirmations (to be implemented)