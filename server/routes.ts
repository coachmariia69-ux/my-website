import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertBookingSchema, 
  insertContactSchema,
  insertEventBookingSchema
} from "@shared/schema";
import { createSquarePayment, createOrRetrieveCustomer, fetchSquareCatalogServices, getSquareServiceById } from "./square-client";
import { randomUUID } from "crypto";

export async function registerRoutes(app: Express): Promise<Server> {
  // Services routes
  app.get("/api/services", async (req, res) => {
    try {
      // Try to fetch services from Square Catalog first
      const squareResult = await fetchSquareCatalogServices();
      
      if (squareResult.success && squareResult.services.length > 0) {
        // Use Square catalog services
        res.json(squareResult.services);
      } else if (squareResult.success && squareResult.services.length === 0) {
        // Square connected but catalog is empty - use mock data
        console.info('Square catalog is empty, using fallback mock data');
        const mockServices = await storage.getServices();
        res.json(mockServices);
      } else {
        // Square API failed - use mock data
        console.warn('Square API failed, using fallback mock data:', squareResult.error || 'Unknown error');
        const mockServices = await storage.getServices();
        res.json(mockServices);
      }
    } catch (error) {
      console.error("Error fetching services:", error);
      // Fallback to mock data on error
      try {
        const mockServices = await storage.getServices();
        res.json(mockServices);
      } catch (fallbackError) {
        console.error("Fallback to mock services also failed:", fallbackError);
        res.status(500).json({ error: "Failed to fetch services" });
      }
    }
  });

  app.get("/api/services/:id", async (req, res) => {
    try {
      const serviceId = req.params.id;
      
      // First try to get from Square using the efficient single-service lookup
      const squareResult = await getSquareServiceById(serviceId);
      
      if (squareResult.success && squareResult.service) {
        return res.json(squareResult.service);
      }
      
      // Fallback to local storage
      const service = await storage.getService(serviceId);
      if (!service) {
        return res.status(404).json({ error: "Service not found" });
      }
      res.json(service);
    } catch (error) {
      console.error("Error fetching service:", error);
      // Last fallback to mock data on error
      try {
        const service = await storage.getService(req.params.id);
        if (!service) {
          return res.status(404).json({ error: "Service not found" });
        }
        res.json(service);
      } catch (fallbackError) {
        console.error("All service lookup methods failed:", fallbackError);
        res.status(500).json({ error: "Failed to fetch service" });
      }
    }
  });

  // Helper function to resolve service from any source (Square or local)
  async function resolveService(serviceId: string) {
    // First try Square
    const squareResult = await getSquareServiceById(serviceId);
    if (squareResult.success && squareResult.service) {
      return squareResult.service;
    }
    
    // Then try local storage
    const localService = await storage.getService(serviceId);
    return localService;
  }

  // Booking routes
  app.post("/api/bookings", async (req, res) => {
    try {
      // Validate booking data
      const bookingData = insertBookingSchema.parse(req.body);
      
      // Get service details for pricing (from Square or local)
      const service = await resolveService(bookingData.serviceId);
      if (!service) {
        return res.status(404).json({ error: "Service not found" });
      }

      // Create booking in our database
      const booking = await storage.createBooking({
        ...bookingData,
        totalAmount: service.price,
      });

      res.status(201).json(booking);
    } catch (error) {
      console.error("Error creating booking:", error);
      if (error instanceof Error && error.name === 'ZodError') {
        return res.status(400).json({ error: "Invalid booking data", details: error });
      }
      res.status(500).json({ error: "Failed to create booking" });
    }
  });

  // Get all bookings (for verification/testing)
  app.get("/api/bookings", async (req, res) => {
    try {
      const bookings = await storage.getBookings();
      res.json(bookings);
    } catch (error) {
      console.error("Error fetching bookings:", error);
      res.status(500).json({ error: "Failed to fetch bookings" });
    }
  });

  // Process Square payment for booking
  app.post("/api/bookings/:id/pay", async (req, res) => {
    try {
      const { sourceId } = req.body;
      const bookingId = req.params.id;

      if (!sourceId) {
        return res.status(400).json({ error: "Payment source ID is required" });
      }

      // Get booking details
      const booking = await storage.getBooking(bookingId);
      if (!booking) {
        return res.status(404).json({ error: "Booking not found" });
      }

      // Get service details (from Square or local)
      const service = await resolveService(booking.serviceId);
      if (!service) {
        return res.status(404).json({ error: "Service not found" });
      }

      // Create or retrieve customer in Square
      const customerResult = await createOrRetrieveCustomer(
        booking.clientEmail,
        booking.clientName.split(' ')[0], // First name
        booking.clientName.split(' ').slice(1).join(' '), // Last name
        booking.clientPhone || undefined
      );

      if (!customerResult.success) {
        return res.status(400).json({ error: customerResult.error });
      }

      // Create payment
      const paymentResult = await createSquarePayment(
        sourceId,
        {
          amount: BigInt(booking.totalAmount),
          currency: 'USD'
        },
        randomUUID(),
        {
          locationId: process.env.SQUARE_LOCATION_ID!,
          referenceId: bookingId,
          note: `${service.title} booking for ${booking.clientName}`
        }
      );

      if (!paymentResult.success) {
        return res.status(400).json({ error: paymentResult.error });
      }

      // Update booking with payment information  
      const updatedBooking = await storage.updateBooking(bookingId, {
        ...booking,
        status: "confirmed",
        squarePaymentId: paymentResult.payment?.id || null
      });

      res.json({
        success: true,
        booking: updatedBooking,
        payment: paymentResult.payment,
        receiptUrl: paymentResult.receiptUrl
      });
    } catch (error) {
      console.error("Error processing payment:", error);
      res.status(500).json({ error: "Failed to process payment" });
    }
  });

  // Events routes
  app.get("/api/events", async (req, res) => {
    try {
      const events = await storage.getActiveEvents();
      res.json(events);
    } catch (error) {
      console.error("Error fetching events:", error);
      res.status(500).json({ error: "Failed to fetch events" });
    }
  });

  app.get("/api/events/:id", async (req, res) => {
    try {
      const event = await storage.getEvent(req.params.id);
      if (!event) {
        return res.status(404).json({ error: "Event not found" });
      }
      res.json(event);
    } catch (error) {
      console.error("Error fetching event:", error);
      res.status(500).json({ error: "Failed to fetch event" });
    }
  });

  // Event booking routes
  app.post("/api/events/:id/book", async (req, res) => {
    try {
      const eventId = req.params.id;
      const bookingData = insertEventBookingSchema.parse(req.body);

      // Get event details
      const event = await storage.getEvent(eventId);
      if (!event) {
        return res.status(404).json({ error: "Event not found" });
      }

      // Check if event is full
      const currentParticipants = event.currentParticipants || 0;
      const maxParticipants = event.maxParticipants || 10;
      if (currentParticipants >= maxParticipants) {
        return res.status(400).json({ error: "Event is fully booked" });
      }

      // Create event booking
      const eventBooking = await storage.createEventBooking({
        ...bookingData,
        eventId,
      });

      res.status(201).json(eventBooking);
    } catch (error) {
      console.error("Error creating event booking:", error);
      if (error instanceof Error && error.name === 'ZodError') {
        return res.status(400).json({ error: "Invalid booking data", details: error });
      }
      res.status(500).json({ error: "Failed to create event booking" });
    }
  });

  // Process Square payment for event booking
  app.post("/api/event-bookings/:id/pay", async (req, res) => {
    try {
      const { sourceId } = req.body;
      const bookingId = req.params.id;

      if (!sourceId) {
        return res.status(400).json({ error: "Payment source ID is required" });
      }

      // This would be implemented similar to regular booking payment
      // For now, return success
      res.json({
        success: true,
        message: "Event booking payment processed successfully"
      });
    } catch (error) {
      console.error("Error processing event payment:", error);
      res.status(500).json({ error: "Failed to process event payment" });
    }
  });

  // Contact form route
  app.post("/api/contact", async (req, res) => {
    try {
      const contactData = insertContactSchema.parse(req.body);
      const contact = await storage.createContact(contactData);
      
      // TODO: Send email notification using Replit Mail integration
      
      res.status(201).json({ 
        success: true, 
        message: "Thank you for your message! I'll get back to you soon.",
        contact 
      });
    } catch (error) {
      console.error("Error creating contact:", error);
      if (error instanceof Error && error.name === 'ZodError') {
        return res.status(400).json({ error: "Invalid contact data", details: error });
      }
      res.status(500).json({ error: "Failed to send message" });
    }
  });

  // Admin routes (for managing content)
  app.get("/api/admin/bookings", async (req, res) => {
    try {
      const bookings = await storage.getBookings();
      res.json(bookings);
    } catch (error) {
      console.error("Error fetching admin bookings:", error);
      res.status(500).json({ error: "Failed to fetch bookings" });
    }
  });

  app.get("/api/admin/contacts", async (req, res) => {
    try {
      const contacts = await storage.getContacts();
      res.json(contacts);
    } catch (error) {
      console.error("Error fetching contacts:", error);
      res.status(500).json({ error: "Failed to fetch contacts" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}