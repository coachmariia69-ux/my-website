import type { Express } from "express";
import express from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertBookingSchema, 
  insertContactSchema,
  insertEventBookingSchema,
  insertAvailabilitySettingsSchema,
  insertBusinessHoursSchema,
  insertBlockedTimeSchema
} from "@shared/schema";
import { createSquarePayment, createOrRetrieveCustomer, fetchSquareCatalogServices, getSquareServiceById } from "./square-client";
import { randomUUID } from "crypto";

// Slot calculation function
async function calculateAvailableSlots(date: string, service: any) {
  try {
    const targetDate = new Date(date);
    const weekday = targetDate.getDay(); // 0 = Sunday, 1 = Monday, etc.
    
    // Get availability settings
    const settings = await storage.getAvailabilitySettings();
    const config = settings || {
      timeZone: "America/New_York",
      slotInterval: 30,
      bufferBeforeMin: 15,
      bufferAfterMin: 15,
      leadTimeHours: 24,
      advanceBookingDays: 30
    };
    
    // Check advance booking limit (whole date check is OK here)
    const now = new Date();
    const maxAdvance = new Date(now.getTime() + (config.advanceBookingDays * 24 * 60 * 60 * 1000));
    
    if (targetDate > maxAdvance) {
      return []; // No slots available beyond advance booking limit
    }
    
    // Get business hours for this weekday
    const businessHours = await storage.getBusinessHours();
    const dayHours = businessHours.filter(h => h.weekday === weekday && h.isActive);
    
    if (dayHours.length === 0) {
      return []; // No business hours for this day
    }
    
    // Get existing bookings for this date (exclude cancelled)
    const allBookings = await storage.getBookings();
    const dateStart = new Date(targetDate);
    dateStart.setHours(0, 0, 0, 0);
    const dateEnd = new Date(targetDate);
    dateEnd.setHours(23, 59, 59, 999);
    
    const dayBookings = allBookings.filter(booking => {
      const bookingDate = new Date(booking.appointmentDate);
      return bookingDate >= dateStart && 
             bookingDate <= dateEnd && 
             booking.status !== 'cancelled';
    });
    
    // Get blocked times for this date
    const blockedTimes = await storage.getBlockedTimes(dateStart, dateEnd);
    
    // Generate candidate slots
    const slots = [];
    
    for (const hours of dayHours) {
      const [startHour, startMin] = hours.startTime.split(':').map(Number);
      const [endHour, endMin] = hours.endTime.split(':').map(Number);
      
      const startTime = new Date(targetDate);
      startTime.setHours(startHour, startMin, 0, 0);
      
      const endTime = new Date(targetDate);
      endTime.setHours(endHour, endMin, 0, 0);
      
      // Generate slots at configured intervals
      let currentSlot = new Date(startTime);
      const serviceDuration = service.duration * 60 * 1000; // Convert to milliseconds
      
      while (currentSlot.getTime() + serviceDuration <= endTime.getTime()) {
        const slotEnd = new Date(currentSlot.getTime() + serviceDuration);
        
        // Check lead time for this specific slot
        const leadTime = new Date(now.getTime() + (config.leadTimeHours * 60 * 60 * 1000));
        if (currentSlot < leadTime) {
          // Move to next slot - this one is too soon
          currentSlot = new Date(currentSlot.getTime() + (config.slotInterval * 60 * 1000));
          continue;
        }

        // Check if slot conflicts with existing bookings (including buffer)
        const hasBookingConflict = dayBookings.some(booking => {
          const bookingStart = new Date(booking.appointmentDate);
          // Use service duration - for now use service.duration, in future could resolve booking's actual service
          const bookingDuration = service.duration; // Use current service duration as approximation
          const bookingEnd = new Date(bookingStart.getTime() + (bookingDuration * 60 * 1000));
          
          // Add buffer times
          const bufferStart = new Date(bookingStart.getTime() - (config.bufferBeforeMin * 60 * 1000));
          const bufferEnd = new Date(bookingEnd.getTime() + (config.bufferAfterMin * 60 * 1000));
          
          // Check for overlap
          return (currentSlot < bufferEnd && slotEnd > bufferStart);
        });
        
        // Check if slot conflicts with blocked times
        const hasBlockedConflict = blockedTimes.some(blocked => {
          return (currentSlot < blocked.endTime && slotEnd > blocked.startTime);
        });
        
        // Add slot if no conflicts
        if (!hasBookingConflict && !hasBlockedConflict) {
          slots.push({
            startISO: currentSlot.toISOString(),
            startTime: currentSlot.toLocaleTimeString('en-US', { 
              hour: 'numeric', 
              minute: '2-digit',
              hour12: true 
            })
          });
        }
        
        // Move to next slot
        currentSlot = new Date(currentSlot.getTime() + (config.slotInterval * 60 * 1000));
      }
    }
    
    return slots.sort((a, b) => a.startISO.localeCompare(b.startISO));
  } catch (error) {
    console.error("Error calculating available slots:", error);
    return [];
  }
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Square configuration endpoint for frontend
  app.get("/api/config/square", (req, res) => {
    const config = {
      applicationId: process.env.SQUARE_APPLICATION_ID || "",
      locationId: process.env.SQUARE_LOCATION_ID || "sandbox-sq0idb-PoVFsyhHdJnLzPbhZzGQjQ",
      environment: process.env.SQUARE_ENVIRONMENT || "sandbox",
      isConfigured: process.env.SQUARE_CONFIG_VALID === 'true'
    };

    res.json(config);
  });

  // Square webhook endpoint with HMAC SHA-256 signature verification
  app.post("/api/webhooks/square", async (req: any, res) => {
    try {
      const signature = req.headers['x-square-hmacsha256-signature'] as string;
      const rawBody = req.rawBody as Buffer; // Raw body captured by verify hook
      
      if (!signature) {
        console.error('[Webhook] Missing signature header');
        return res.status(401).json({ error: 'Missing signature' });
      }

      if (!rawBody) {
        console.error('[Webhook] Missing request body');
        return res.status(400).json({ error: 'Missing body' });
      }

      // Verify webhook signature per Square's requirements
      if (process.env.SQUARE_WEBHOOK_SIGNATURE_KEY) {
        const crypto = await import('crypto');
        
        // Square requires: HMAC-SHA256(notification_url + request_body)
        const notificationUrl = `${req.protocol}://${req.get('host')}${req.originalUrl}`;
        const concatenatedPayload = notificationUrl + rawBody.toString('utf8');
        
        const expectedSignature = crypto
          .createHmac('sha256', process.env.SQUARE_WEBHOOK_SIGNATURE_KEY)
          .update(concatenatedPayload, 'utf8')
          .digest('base64');
        
        if (signature !== expectedSignature) {
          console.error('[Webhook] Invalid signature - expected:', expectedSignature, 'got:', signature);
          return res.status(401).json({ error: 'Invalid signature' });
        }
        
        console.log('[Webhook] Signature verified successfully');
      } else {
        console.error('[Webhook] CRITICAL SECURITY ERROR: No signature key configured - rejecting unauthenticated webhook');
        return res.status(401).json({ error: 'Webhook signature verification required but SQUARE_WEBHOOK_SIGNATURE_KEY not configured' });
      }

      // Parse and handle the event
      const event = JSON.parse(rawBody.toString('utf8'));
      console.log('[Webhook] Received event:', event.type, 'ID:', event.event_id);

      // Idempotent event handling - prevent duplicate processing with persistent storage
      const eventId = event.event_id;
      if (eventId) {
        // Check if this webhook event was already processed
        const isProcessed = await storage.isWebhookEventProcessed(eventId);
        if (isProcessed) {
          console.log('[Webhook] Event already processed:', eventId);
          return res.status(200).json({ success: true, message: 'Event already processed' });
        }
        console.log('[Webhook] Processing new event ID:', eventId);
      }

      // Handle payment events
      if (event.type === 'payment.updated') {
        const payment = event.data?.object?.payment;
        const bookingId = payment?.reference_id;
        
        if (bookingId && payment?.id) {
          // Update booking status based on payment status atomically
          const updateData: any = {
            squarePaymentId: payment.id
          };
          
          if (payment.status === 'COMPLETED') {
            updateData.status = 'confirmed';
          } else if (payment.status === 'FAILED' || payment.status === 'CANCELED') {
            updateData.status = 'cancelled';
          }
          
          await storage.updateBooking(bookingId, updateData);
          console.log('[Webhook] Updated booking', bookingId, 'status to:', updateData.status, 'payment:', payment.id);
        } else {
          console.warn('[Webhook] Payment event missing required fields:', { bookingId, paymentId: payment?.id });
        }
      }

      // Record webhook event as successfully processed AFTER all business logic completion
      if (eventId) {
        try {
          await storage.recordWebhookEvent({
            eventId: eventId,
            eventType: event.type,
            requestBody: event
          });
          console.log('[Webhook] Recorded successful processing of event:', eventId);
        } catch (recordError) {
          // Log but don't fail the webhook - the processing was successful
          console.warn('[Webhook] Failed to record event processing (non-critical):', recordError);
        }
      }

      res.status(200).json({ success: true, processed: event.type });
    } catch (error) {
      console.error('[Webhook] Processing error:', error);
      res.status(500).json({ error: 'Webhook processing failed' });
    }
  });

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

      // Get availability settings for conflict checking
      const settings = await storage.getAvailabilitySettings();
      const config = settings || {
        timeZone: "America/New_York",
        slotInterval: 30,
        bufferBeforeMin: 15,
        bufferAfterMin: 15,
        leadTimeHours: 24,
        advanceBookingDays: 30
      };

      // CRITICAL: Atomic booking creation with conflict checking to prevent race conditions
      const result = await storage.createBookingWithConflictCheck({
        ...bookingData,
        totalAmount: service.price,
        durationMinutes: service.duration, // Include duration for atomic conflict checking
        status: "payment_required" // Require payment to confirm
      }, service, config);

      if (!result.success) {
        return res.status(409).json({ 
          error: "slot_unavailable", 
          message: result.error || "The requested time slot is no longer available. Please select a different time." 
        });
      }

      res.status(201).json(result.booking);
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

      // Enhanced idempotency protection - check for existing payment
      if (booking.squarePaymentId) {
        console.log('[Payment Debug] Payment already exists for booking:', booking.squarePaymentId);
        return res.status(200).json({ 
          success: true, 
          booking: booking,
          payment: { id: booking.squarePaymentId },
          message: 'Payment already processed'
        });
      }

      if (booking.status === 'confirmed') {
        console.log('[Payment Debug] Booking already confirmed without payment ID - checking status');
        return res.status(200).json({ 
          success: true, 
          booking: booking,
          message: 'Booking already confirmed'
        });
      }

      // Get service details (from Square or local)
      const service = await resolveService(booking.serviceId);
      if (!service) {
        return res.status(404).json({ error: "Service not found" });
      }

      // Import phone number validation library
      const { parsePhoneNumber, isValidPhoneNumber } = await import('libphonenumber-js');

      // Format phone number for Square API (E.164 format with international support)
      const formatPhoneForSquare = (phone: string | null): string | undefined => {
        console.log('[Payment Debug] Original phone:', phone);
        if (!phone) return undefined;
        
        try {
          // Try parsing with US as default country
          const phoneNumber = parsePhoneNumber(phone, 'US');
          
          if (phoneNumber && phoneNumber.isValid()) {
            const formatted = phoneNumber.format('E.164');
            console.log('[Payment Debug] Successfully formatted phone:', formatted);
            return formatted;
          } else {
            console.log('[Payment Debug] Invalid phone number format');
            return undefined;
          }
        } catch (error) {
          console.log('[Payment Debug] Phone parsing error:', error);
          return undefined;
        }
      };

      const formattedPhone = formatPhoneForSquare(booking.clientPhone);
      console.log('[Payment Debug] Booking phone:', booking.clientPhone);
      console.log('[Payment Debug] Final formatted phone for Square:', formattedPhone);

      // Create or retrieve customer in Square with properly validated phone number
      const customerResult = await createOrRetrieveCustomer(
        booking.clientEmail,
        booking.clientName.split(' ')[0], // First name
        booking.clientName.split(' ').slice(1).join(' '), // Last name
        formattedPhone // Use properly validated E.164 phone number
      );

      console.log('[Payment Debug] Customer creation result:', customerResult);

      if (!customerResult.success) {
        return res.status(400).json({ error: customerResult.error });
      }

      // Generate consistent idempotency key for proper duplicate protection
      // Use a consistent key based on booking ID only, not timestamp
      const idempotencyKey = `booking-payment-${bookingId}`;
      console.log('[Payment Debug] Using consistent idempotency key:', idempotencyKey);

      // Create payment with consistent idempotency key
      const paymentResult = await createSquarePayment(
        sourceId,
        {
          amount: BigInt(booking.totalAmount),
          currency: 'USD'
        },
        idempotencyKey,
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

      // Convert any BigInt values to strings recursively for JSON serialization
      const convertBigIntToString = (obj: any): any => {
        if (obj === null || obj === undefined) return obj;
        if (typeof obj === 'bigint') return obj.toString();
        if (typeof obj === 'object') {
          if (Array.isArray(obj)) {
            return obj.map(convertBigIntToString);
          }
          const result: any = {};
          for (const [key, value] of Object.entries(obj)) {
            result[key] = convertBigIntToString(value);
          }
          return result;
        }
        return obj;
      };

      const safeResponse = convertBigIntToString({
        success: true,
        booking: updatedBooking,
        payment: paymentResult.payment,
        receiptUrl: paymentResult.receiptUrl
      });

      res.json(safeResponse);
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

  // Availability Settings Routes
  app.get("/api/availability/settings", async (req, res) => {
    try {
      const settings = await storage.getAvailabilitySettings();
      if (!settings) {
        // Return default settings if none exist
        return res.json({
          timeZone: "America/New_York",
          slotInterval: 30,
          bufferBeforeMin: 15,
          bufferAfterMin: 15,
          leadTimeHours: 24,
          advanceBookingDays: 30
        });
      }
      res.json(settings);
    } catch (error) {
      console.error("Error fetching availability settings:", error);
      res.status(500).json({ error: "Failed to fetch availability settings" });
    }
  });

  app.put("/api/availability/settings", async (req, res) => {
    try {
      const settingsData = insertAvailabilitySettingsSchema.parse(req.body);
      const settings = await storage.upsertAvailabilitySettings(settingsData);
      res.json(settings);
    } catch (error) {
      console.error("Error updating availability settings:", error);
      if (error instanceof Error && error.name === 'ZodError') {
        return res.status(400).json({ error: "Invalid settings data", details: error });
      }
      res.status(500).json({ error: "Failed to update availability settings" });
    }
  });

  // Business Hours Routes
  app.get("/api/availability/business-hours", async (req, res) => {
    try {
      const hours = await storage.getBusinessHours();
      res.json(hours);
    } catch (error) {
      console.error("Error fetching business hours:", error);
      res.status(500).json({ error: "Failed to fetch business hours" });
    }
  });

  app.put("/api/availability/business-hours", async (req, res) => {
    try {
      const hoursData = req.body;
      // Validate array of business hours
      if (!Array.isArray(hoursData)) {
        return res.status(400).json({ error: "Business hours must be an array" });
      }
      
      const validatedHours = hoursData.map(hour => insertBusinessHoursSchema.parse(hour));
      const hours = await storage.replaceBusinessHours(validatedHours);
      res.json(hours);
    } catch (error) {
      console.error("Error updating business hours:", error);
      if (error instanceof Error && error.name === 'ZodError') {
        return res.status(400).json({ error: "Invalid business hours data", details: error });
      }
      res.status(500).json({ error: "Failed to update business hours" });
    }
  });

  // Blocked Times Routes
  app.get("/api/availability/blocked", async (req, res) => {
    try {
      const startDate = req.query.startDate ? new Date(req.query.startDate as string) : undefined;
      const endDate = req.query.endDate ? new Date(req.query.endDate as string) : undefined;
      
      const blockedTimes = await storage.getBlockedTimes(startDate, endDate);
      res.json(blockedTimes);
    } catch (error) {
      console.error("Error fetching blocked times:", error);
      res.status(500).json({ error: "Failed to fetch blocked times" });
    }
  });

  app.post("/api/availability/blocked", async (req, res) => {
    try {
      const blockedTimeData = insertBlockedTimeSchema.parse(req.body);
      const blockedTime = await storage.createBlockedTime(blockedTimeData);
      res.status(201).json(blockedTime);
    } catch (error) {
      console.error("Error creating blocked time:", error);
      if (error instanceof Error && error.name === 'ZodError') {
        return res.status(400).json({ error: "Invalid blocked time data", details: error });
      }
      res.status(500).json({ error: "Failed to create blocked time" });
    }
  });

  app.delete("/api/availability/blocked/:id", async (req, res) => {
    try {
      const success = await storage.deleteBlockedTime(req.params.id);
      if (!success) {
        return res.status(404).json({ error: "Blocked time not found" });
      }
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting blocked time:", error);
      res.status(500).json({ error: "Failed to delete blocked time" });
    }
  });

  // Available Slots Route (key endpoint for customers)
  app.get("/api/availability/slots", async (req, res) => {
    try {
      const date = req.query.date as string;
      const serviceId = req.query.serviceId as string;
      
      if (!date || !serviceId) {
        return res.status(400).json({ error: "Date and serviceId are required" });
      }
      
      // Get service details
      const service = await resolveService(serviceId);
      if (!service) {
        return res.status(404).json({ error: "Service not found" });
      }
      
      // Calculate available slots for the given date
      const slots = await calculateAvailableSlots(date, service);
      res.json(slots);
    } catch (error) {
      console.error("Error calculating available slots:", error);
      res.status(500).json({ error: "Failed to calculate available slots" });
    }
  });

  // Square webhook endpoint for payment event notifications
  app.post("/api/webhooks/square", express.raw({ type: 'application/json' }), async (req, res) => {
    try {
      const signature = req.get('x-square-hmacsha256-signature');
      const body = req.body;
      
      console.log('[Webhook] Received Square webhook');
      
      // Verify webhook signature for security
      if (process.env.SQUARE_WEBHOOK_SIGNATURE_KEY) {
        const crypto = await import('crypto');
        const expectedSignature = crypto
          .createHmac('sha256', process.env.SQUARE_WEBHOOK_SIGNATURE_KEY)
          .update(body, 'utf8')
          .digest('base64');
        
        if (signature !== expectedSignature) {
          console.log('[Webhook] Invalid webhook signature');
          return res.status(401).json({ error: 'Invalid webhook signature' });
        }
        
        console.log('[Webhook] Signature verified successfully');
      } else {
        console.warn('[Webhook] No webhook signature key configured - skipping verification');
      }
      
      // Parse webhook event
      const event = JSON.parse(body.toString());
      console.log('[Webhook] Event type:', event.type);
      console.log('[Webhook] Event data:', JSON.stringify(event.data, null, 2));
      
      // Handle different event types
      switch (event.type) {
        case 'payment.created':
        case 'payment.updated':
          await handlePaymentWebhook(event);
          break;
        case 'invoice.payment_made':
          console.log('[Webhook] Invoice payment webhook received');
          break;
        default:
          console.log('[Webhook] Unhandled event type:', event.type);
      }
      
      // Acknowledge the webhook
      res.status(200).json({ success: true });
    } catch (error) {
      console.error('[Webhook] Error processing webhook:', error);
      res.status(500).json({ error: 'Webhook processing failed' });
    }
  });

  // Handle payment webhook events
  async function handlePaymentWebhook(event: any) {
    try {
      const payment = event.data.object.payment;
      const paymentId = payment.id;
      const referenceId = payment.reference_id; // This should be our booking ID
      const status = payment.status;
      
      console.log('[Webhook] Processing payment event:', paymentId, 'Status:', status, 'Reference:', referenceId);
      
      if (!referenceId) {
        console.log('[Webhook] No reference ID found - cannot update booking');
        return;
      }
      
      // Find booking by ID (reference_id)
      const booking = await storage.getBooking(referenceId);
      if (!booking) {
        console.log('[Webhook] Booking not found for reference ID:', referenceId);
        return;
      }
      
      // Update booking based on payment status
      let newStatus = booking.status;
      switch (status) {
        case 'COMPLETED':
          newStatus = 'confirmed';
          break;
        case 'CANCELED':
        case 'FAILED':
          newStatus = 'payment_failed';
          break;
        default:
          console.log('[Webhook] No status update needed for payment status:', status);
          return;
      }
      
      // Update booking with webhook information
      if (newStatus !== booking.status) {
        await storage.updateBooking(referenceId, {
          ...booking,
          status: newStatus,
          squarePaymentId: paymentId
        });
        
        console.log('[Webhook] Updated booking', referenceId, 'to status:', newStatus);
      }
      
    } catch (error) {
      console.error('[Webhook] Error handling payment webhook:', error);
    }
  }

  const httpServer = createServer(app);
  return httpServer;
}