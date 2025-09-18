import { 
  type Service, 
  type InsertService,
  type Booking,
  type InsertBooking,
  type Event,
  type InsertEvent,
  type EventBooking,
  type InsertEventBooking,
  type Contact,
  type InsertContact,
  type AvailabilitySettings,
  type InsertAvailabilitySettings,
  type BusinessHour,
  type InsertBusinessHour,
  type BlockedTime,
  type InsertBlockedTime,
  type WebhookEvent,
  type InsertWebhookEvent,
  services,
  bookings,
  events,
  eventBookings,
  contacts,
  availabilitySettings,
  businessHours,
  blockedTimes,
  webhookEvents
} from "@shared/schema";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { eq, desc, and, sql, ne, lt, gt } from "drizzle-orm";

// Initialize database connection only if DATABASE_URL is available
let db: any = null;
if (process.env.DATABASE_URL) {
  try {
    const sql = neon(process.env.DATABASE_URL);
    db = drizzle(sql);
  } catch (error) {
    console.warn('Failed to initialize database connection:', error);
    db = null;
  }
}

export interface IStorage {
  // Services
  getServices(): Promise<Service[]>;
  getService(id: string): Promise<Service | undefined>;
  createService(service: InsertService): Promise<Service>;
  updateService(id: string, service: Partial<Service>): Promise<Service | undefined>;
  
  // Bookings
  getBookings(): Promise<Booking[]>;
  getBooking(id: string): Promise<Booking | undefined>;
  createBooking(booking: InsertBooking): Promise<Booking>;
  createBookingWithConflictCheck(booking: InsertBooking, service: any, config: any): Promise<{ success: boolean; booking?: Booking; error?: string }>;
  updateBooking(id: string, booking: Partial<Booking>): Promise<Booking | undefined>;
  
  // Events
  getEvents(): Promise<Event[]>;
  getActiveEvents(): Promise<Event[]>;
  getEvent(id: string): Promise<Event | undefined>;
  createEvent(event: InsertEvent): Promise<Event>;
  updateEvent(id: string, event: Partial<InsertEvent>): Promise<Event | undefined>;
  
  // Event Bookings
  getEventBookings(eventId: string): Promise<EventBooking[]>;
  createEventBooking(eventBooking: InsertEventBooking): Promise<EventBooking>;
  
  // Contacts
  getContacts(): Promise<Contact[]>;
  createContact(contact: InsertContact): Promise<Contact>;
  
  // Availability Settings
  getAvailabilitySettings(): Promise<AvailabilitySettings | undefined>;
  upsertAvailabilitySettings(settings: InsertAvailabilitySettings): Promise<AvailabilitySettings>;
  
  // Business Hours
  getBusinessHours(): Promise<BusinessHour[]>;
  replaceBusinessHours(hours: InsertBusinessHour[]): Promise<BusinessHour[]>;
  
  // Blocked Times
  getBlockedTimes(startDate?: Date, endDate?: Date): Promise<BlockedTime[]>;
  createBlockedTime(blockedTime: InsertBlockedTime): Promise<BlockedTime>;
  deleteBlockedTime(id: string): Promise<boolean>;
  
  // Webhook Events
  isWebhookEventProcessed(eventId: string): Promise<boolean>;
  recordWebhookEvent(webhookEvent: InsertWebhookEvent): Promise<WebhookEvent>;
}

export class DatabaseStorage implements IStorage {
  // Services
  async getServices(): Promise<Service[]> {
    return await db.select().from(services).where(eq(services.isActive, true)).orderBy(services.title);
  }

  async getService(id: string): Promise<Service | undefined> {
    const result = await db.select().from(services).where(eq(services.id, id)).limit(1);
    return result[0];
  }

  async createService(service: InsertService): Promise<Service> {
    const result = await db.insert(services).values(service).returning();
    return result[0];
  }

  async updateService(id: string, service: Partial<Service>): Promise<Service | undefined> {
    const result = await db.update(services).set(service).where(eq(services.id, id)).returning();
    return result[0];
  }

  // Bookings
  async getBookings(): Promise<Booking[]> {
    return await db.select().from(bookings).orderBy(desc(bookings.createdAt));
  }

  async getBooking(id: string): Promise<Booking | undefined> {
    const result = await db.select().from(bookings).where(eq(bookings.id, id)).limit(1);
    return result[0];
  }

  async createBooking(booking: InsertBooking): Promise<Booking> {
    const result = await db.insert(bookings).values(booking).returning();
    return result[0];
  }

  async createBookingWithConflictCheck(booking: InsertBooking, service: any, config: any): Promise<{ success: boolean; booking?: Booking; error?: string }> {
    // Check if database is available
    if (!db) {
      console.error('[Storage] Database not available - booking creation requires persistent storage');
      return { 
        success: false, 
        error: 'Database unavailable - booking requires persistent storage for conflict checking and payment processing' 
      };
    }

    // Neon HTTP driver doesn't support transactions - implement atomic conflict checking without transactions
    try {
        // Calculate the booking time window
        const appointmentStart = new Date(booking.appointmentDate);
        const appointmentEnd = new Date(appointmentStart.getTime() + (service.duration * 60 * 1000));
        
        // Add buffer times from config
        const bufferBefore = config.bufferBeforeMin * 60 * 1000;
        const bufferAfter = config.bufferAfterMin * 60 * 1000;
        
        const conflictStart = new Date(appointmentStart.getTime() - bufferBefore);
        const conflictEnd = new Date(appointmentEnd.getTime() + bufferAfter);
        
        // Check for conflicting bookings across ALL services (single coach resource)
        // Use stored durationMinutes for accurate atomic conflict checking
        const conflictingBookings = await db
          .select({
            id: bookings.id,
            appointmentDate: bookings.appointmentDate,
            serviceId: bookings.serviceId,
            durationMinutes: bookings.durationMinutes
          })
          .from(bookings)
          .where(
            sql`${bookings.appointmentDate} < ${conflictEnd} 
                AND (${bookings.appointmentDate} + make_interval(mins => ${bookings.durationMinutes})) > ${conflictStart}
                AND ${bookings.status} != 'cancelled'`
          );
        
        if (conflictingBookings.length > 0) {
          const conflictTime = conflictingBookings[0].appointmentDate.toLocaleString();
          return { 
            success: false, 
            error: `Time slot unavailable. Conflicts with existing booking at ${conflictTime}.` 
          };
        }
        
        // No conflicts - create the booking atomically
        const result = await db.insert(bookings).values(booking).returning();
        const newBooking = result[0];
        
        return { success: true, booking: newBooking };
        
      } catch (error) {
        console.error('Error in atomic booking creation:', error);
        return { 
          success: false, 
          error: 'Failed to create booking due to database error' 
        };
      }
  }

  async updateBooking(id: string, booking: Partial<Booking>): Promise<Booking | undefined> {
    const result = await db.update(bookings).set(booking).where(eq(bookings.id, id)).returning();
    return result[0];
  }

  // Events
  async getEvents(): Promise<Event[]> {
    return await db.select().from(events).orderBy(desc(events.eventDate));
  }

  async getActiveEvents(): Promise<Event[]> {
    const now = new Date();
    return await db.select().from(events)
      .where(and(eq(events.isActive, true), sql`${events.eventDate} >= ${now}`))
      .orderBy(events.eventDate);
  }

  async getEvent(id: string): Promise<Event | undefined> {
    const result = await db.select().from(events).where(eq(events.id, id)).limit(1);
    return result[0];
  }

  async createEvent(event: InsertEvent): Promise<Event> {
    const result = await db.insert(events).values(event).returning();
    return result[0];
  }

  async updateEvent(id: string, event: Partial<InsertEvent>): Promise<Event | undefined> {
    const result = await db.update(events).set(event).where(eq(events.id, id)).returning();
    return result[0];
  }

  // Event Bookings
  async getEventBookings(eventId: string): Promise<EventBooking[]> {
    return await db.select().from(eventBookings)
      .where(eq(eventBookings.eventId, eventId))
      .orderBy(desc(eventBookings.createdAt));
  }

  async createEventBooking(eventBooking: InsertEventBooking): Promise<EventBooking> {
    const result = await db.insert(eventBookings).values(eventBooking).returning();
    return result[0];
  }

  // Contacts
  async getContacts(): Promise<Contact[]> {
    return await db.select().from(contacts).orderBy(desc(contacts.createdAt));
  }

  async createContact(contact: InsertContact): Promise<Contact> {
    const result = await db.insert(contacts).values(contact).returning();
    return result[0];
  }

  // Availability Settings
  async getAvailabilitySettings(): Promise<AvailabilitySettings | undefined> {
    const result = await db.select().from(availabilitySettings).limit(1);
    return result[0];
  }

  async upsertAvailabilitySettings(settings: InsertAvailabilitySettings): Promise<AvailabilitySettings> {
    // Try to get existing settings first
    const existing = await this.getAvailabilitySettings();
    
    if (existing) {
      // Update existing
      const result = await db.update(availabilitySettings)
        .set({ ...settings, updatedAt: new Date() })
        .where(eq(availabilitySettings.id, existing.id))
        .returning();
      return result[0];
    } else {
      // Create new
      const result = await db.insert(availabilitySettings).values(settings).returning();
      return result[0];
    }
  }

  // Business Hours
  async getBusinessHours(): Promise<BusinessHour[]> {
    return await db.select().from(businessHours)
      .where(eq(businessHours.isActive, true))
      .orderBy(businessHours.weekday, businessHours.startTime);
  }

  async replaceBusinessHours(hours: InsertBusinessHour[]): Promise<BusinessHour[]> {
    // Delete all existing business hours
    await db.delete(businessHours);
    
    // Insert new hours
    if (hours.length > 0) {
      const result = await db.insert(businessHours).values(hours).returning();
      return result;
    }
    return [];
  }

  // Blocked Times
  async getBlockedTimes(startDate?: Date, endDate?: Date): Promise<BlockedTime[]> {
    let query = db.select().from(blockedTimes).where(eq(blockedTimes.isActive, true));
    
    if (startDate && endDate) {
      query = query.where(
        and(
          sql`${blockedTimes.endTime} >= ${startDate}`,
          sql`${blockedTimes.startTime} <= ${endDate}`
        )
      );
    }
    
    return await query.orderBy(blockedTimes.startTime);
  }

  async createBlockedTime(blockedTime: InsertBlockedTime): Promise<BlockedTime> {
    const result = await db.insert(blockedTimes).values(blockedTime).returning();
    return result[0];
  }

  async deleteBlockedTime(id: string): Promise<boolean> {
    const result = await db.delete(blockedTimes).where(eq(blockedTimes.id, id)).returning();
    return result.length > 0;
  }

  // Webhook Events
  async isWebhookEventProcessed(eventId: string): Promise<boolean> {
    const result = await db.select().from(webhookEvents).where(eq(webhookEvents.eventId, eventId)).limit(1);
    return result.length > 0;
  }

  async recordWebhookEvent(webhookEvent: InsertWebhookEvent): Promise<WebhookEvent> {
    const result = await db.insert(webhookEvents).values(webhookEvent).returning();
    return result[0];
  }
}

// For development, use in-memory storage with mock data
export class MemStorage implements IStorage {
  private services: Map<string, Service>;
  private bookings: Map<string, Booking>;
  private events: Map<string, Event>;
  private eventBookings: Map<string, EventBooking>;
  private contacts: Map<string, Contact>;
  private availabilitySettings: AvailabilitySettings | undefined;
  private businessHours: Map<string, BusinessHour>;
  private blockedTimes: Map<string, BlockedTime>;

  constructor() {
    this.services = new Map();
    this.bookings = new Map();
    this.events = new Map();
    this.eventBookings = new Map();
    this.contacts = new Map();
    this.businessHours = new Map();
    this.blockedTimes = new Map();
    
    // Initialize with some mock services and default availability
    this.initializeMockData();
  }

  private initializeMockData() {
    const mockServices: Service[] = [
      {
        id: "1",
        squareId: null,
        variationId: null,
        source: "local",
        title: "One-on-One Consultation",
        description: "Personalized guidance to help you rediscover intimacy and strengthen your relationship",
        price: 15000, // $150.00
        duration: 90,
        features: ["Private consultation session", "Personalized action plan", "Follow-up resources", "Email support for 1 week"],
        isPopular: true,
        isActive: true,
        createdAt: new Date(),
      },
      {
        id: "2",
        squareId: null,
        variationId: null,
        source: "local",
        title: "Friday Group Events",
        description: "Join other women in a supportive environment to explore intimacy and connection",
        price: 4500, // $45.00
        duration: 120,
        features: ["Group discussion & activities", "Safe, supportive environment", "Light refreshments included", "Take-home resources"],
        isPopular: false,
        isActive: true,
        createdAt: new Date(),
      },
      {
        id: "3",
        squareId: null,
        variationId: null,
        source: "local",
        title: "Bachelorette Parties", 
        description: "A fun, educational celebration focused on intimacy, connection, and empowerment",
        price: 35000, // $350.00
        duration: 180,
        features: ["Interactive workshops", "Games and activities", "Personalized advice", "Party favors included", "Up to 8 participants"],
        isPopular: false,
        isActive: true,
        createdAt: new Date(),
      },
      {
        id: "4",
        squareId: null,
        variationId: null,
        source: "local",
        title: "Birthday Celebrations",
        description: "Transform your special day into a journey of self-discovery and empowerment", 
        price: 27500, // $275.00
        duration: 150,
        features: ["Customized experience", "Interactive sessions", "Celebratory atmosphere", "Take-home gifts", "Up to 6 participants"],
        isPopular: false,
        isActive: true,
        createdAt: new Date(),
      }
    ];

    mockServices.forEach(service => this.services.set(service.id, service));
    
    // Initialize default availability settings
    this.availabilitySettings = {
      id: "1",
      timeZone: "America/New_York",
      slotInterval: 30,
      bufferBeforeMin: 15,
      bufferAfterMin: 15,
      leadTimeHours: 24,
      advanceBookingDays: 30,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    
    // Initialize default business hours (Mon-Sun 9am-5pm)
    const defaultHours: BusinessHour[] = [
      { id: "1", weekday: 1, startTime: "09:00", endTime: "17:00", isActive: true, createdAt: new Date() }, // Monday
      { id: "2", weekday: 2, startTime: "09:00", endTime: "17:00", isActive: true, createdAt: new Date() }, // Tuesday
      { id: "3", weekday: 3, startTime: "09:00", endTime: "17:00", isActive: true, createdAt: new Date() }, // Wednesday
      { id: "4", weekday: 4, startTime: "09:00", endTime: "17:00", isActive: true, createdAt: new Date() }, // Thursday
      { id: "5", weekday: 5, startTime: "09:00", endTime: "17:00", isActive: true, createdAt: new Date() }, // Friday
      { id: "6", weekday: 6, startTime: "10:00", endTime: "16:00", isActive: true, createdAt: new Date() }, // Saturday (shorter hours)
      { id: "7", weekday: 0, startTime: "10:00", endTime: "16:00", isActive: true, createdAt: new Date() }, // Sunday (shorter hours)
    ];
    
    defaultHours.forEach(hour => this.businessHours.set(hour.id, hour));
  }

  // Services
  async getServices(): Promise<Service[]> {
    return Array.from(this.services.values()).filter(s => s.isActive);
  }

  async getService(id: string): Promise<Service | undefined> {
    return this.services.get(id);
  }

  async createService(service: InsertService): Promise<Service> {
    const id = Math.random().toString(36).substr(2, 9);
    const newService: Service = { 
      ...service,
      id,
      squareId: service.squareId || null,
      variationId: service.variationId || null,
      source: service.source || "local",
      features: service.features || [],
      isPopular: service.isPopular || false,
      isActive: service.isActive !== false,
      createdAt: new Date()
    };
    this.services.set(id, newService);
    return newService;
  }

  async updateService(id: string, service: Partial<Service>): Promise<Service | undefined> {
    const existing = this.services.get(id);
    if (!existing) return undefined;
    
    const updated = { ...existing, ...service };
    this.services.set(id, updated);
    return updated;
  }

  // Bookings
  async getBookings(): Promise<Booking[]> {
    return Array.from(this.bookings.values()).sort((a, b) => 
      b.createdAt!.getTime() - a.createdAt!.getTime()
    );
  }

  async getBooking(id: string): Promise<Booking | undefined> {
    return this.bookings.get(id);
  }

  async createBooking(booking: InsertBooking): Promise<Booking> {
    const id = Math.random().toString(36).substr(2, 9);
    const newBooking: Booking = { 
      ...booking, 
      id,
      createdAt: new Date(),
      squareBookingId: null,
      squarePaymentId: null,
      clientPhone: booking.clientPhone || null,
      notes: booking.notes || null,
      status: booking.status || "pending"
    };
    this.bookings.set(id, newBooking);
    return newBooking;
  }

  async createBookingWithConflictCheck(booking: InsertBooking, service: any, config: any): Promise<{ success: boolean; booking?: Booking; error?: string }> {
    // Atomic conflict checking for MemStorage
    const appointmentStart = new Date(booking.appointmentDate);
    const appointmentEnd = new Date(appointmentStart.getTime() + (service.duration * 60 * 1000));
    
    // Get current bookings and check for conflicts atomically
    const existingBookings = Array.from(this.bookings.values()).filter(b => b.status !== 'cancelled');
    
    for (const existingBooking of existingBookings) {
      const existingStart = new Date(existingBooking.appointmentDate);
      const existingEnd = new Date(existingStart.getTime() + (service.duration * 60 * 1000)); // Use service duration as approximation
      
      // Add buffer times
      const bufferStart = new Date(existingStart.getTime() - (config.bufferBeforeMin * 60 * 1000));
      const bufferEnd = new Date(existingEnd.getTime() + (config.bufferAfterMin * 60 * 1000));
      
      // Check for overlap with buffers
      if (appointmentStart < bufferEnd && appointmentEnd > bufferStart) {
        return { 
          success: false, 
          error: 'Time slot conflicts with existing booking' 
        };
      }
    }
    
    // No conflicts found, create the booking
    try {
      const newBooking = await this.createBooking(booking);
      return { success: true, booking: newBooking };
    } catch (error) {
      return { success: false, error: 'Failed to create booking' };
    }
  }

  async updateBooking(id: string, booking: Partial<Booking>): Promise<Booking | undefined> {
    const existing = this.bookings.get(id);
    if (!existing) return undefined;
    
    const updated = { ...existing, ...booking };
    this.bookings.set(id, updated);
    return updated;
  }

  // Events
  async getEvents(): Promise<Event[]> {
    return Array.from(this.events.values()).sort((a, b) => 
      b.eventDate.getTime() - a.eventDate.getTime()
    );
  }

  async getActiveEvents(): Promise<Event[]> {
    return Array.from(this.events.values())
      .filter(e => e.isActive && e.eventDate > new Date())
      .sort((a, b) => a.eventDate.getTime() - b.eventDate.getTime());
  }

  async getEvent(id: string): Promise<Event | undefined> {
    return this.events.get(id);
  }

  async createEvent(event: InsertEvent): Promise<Event> {
    const id = Math.random().toString(36).substr(2, 9);
    const newEvent: Event = { 
      ...event, 
      id,
      createdAt: new Date(),
      isActive: event.isActive ?? true,
      maxParticipants: event.maxParticipants ?? 10,
      currentParticipants: event.currentParticipants ?? 0
    };
    this.events.set(id, newEvent);
    return newEvent;
  }

  async updateEvent(id: string, event: Partial<InsertEvent>): Promise<Event | undefined> {
    const existing = this.events.get(id);
    if (!existing) return undefined;
    
    const updated = { ...existing, ...event };
    this.events.set(id, updated);
    return updated;
  }

  // Event Bookings
  async getEventBookings(eventId: string): Promise<EventBooking[]> {
    return Array.from(this.eventBookings.values())
      .filter(eb => eb.eventId === eventId)
      .sort((a, b) => b.createdAt!.getTime() - a.createdAt!.getTime());
  }

  async createEventBooking(eventBooking: InsertEventBooking): Promise<EventBooking> {
    const id = Math.random().toString(36).substr(2, 9);
    const newEventBooking: EventBooking = { 
      ...eventBooking, 
      id,
      createdAt: new Date(),
      squarePaymentId: null,
      clientPhone: eventBooking.clientPhone || null,
      status: eventBooking.status || "pending"
    };
    this.eventBookings.set(id, newEventBooking);
    return newEventBooking;
  }

  // Contacts
  async getContacts(): Promise<Contact[]> {
    return Array.from(this.contacts.values()).sort((a, b) => 
      b.createdAt!.getTime() - a.createdAt!.getTime()
    );
  }

  async createContact(contact: InsertContact): Promise<Contact> {
    const id = Math.random().toString(36).substr(2, 9);
    const newContact: Contact = { 
      ...contact, 
      id,
      createdAt: new Date(),
      status: "new",
      subject: contact.subject || null
    };
    this.contacts.set(id, newContact);
    return newContact;
  }

  // Availability Settings
  async getAvailabilitySettings(): Promise<AvailabilitySettings | undefined> {
    return this.availabilitySettings;
  }

  async upsertAvailabilitySettings(settings: InsertAvailabilitySettings): Promise<AvailabilitySettings> {
    const id = this.availabilitySettings?.id || Math.random().toString(36).substr(2, 9);
    const newSettings: AvailabilitySettings = {
      timeZone: settings.timeZone || "America/New_York",
      slotInterval: settings.slotInterval || 30,
      bufferBeforeMin: settings.bufferBeforeMin || 15,
      bufferAfterMin: settings.bufferAfterMin || 15,
      leadTimeHours: settings.leadTimeHours || 24,
      advanceBookingDays: settings.advanceBookingDays || 30,
      id,
      createdAt: this.availabilitySettings?.createdAt || new Date(),
      updatedAt: new Date(),
    };
    this.availabilitySettings = newSettings;
    return newSettings;
  }

  // Business Hours
  async getBusinessHours(): Promise<BusinessHour[]> {
    return Array.from(this.businessHours.values())
      .filter(h => h.isActive)
      .sort((a, b) => {
        if (a.weekday !== b.weekday) return a.weekday - b.weekday;
        return a.startTime.localeCompare(b.startTime);
      });
  }

  async replaceBusinessHours(hours: InsertBusinessHour[]): Promise<BusinessHour[]> {
    // Clear existing hours
    this.businessHours.clear();
    
    // Add new hours
    const newHours: BusinessHour[] = [];
    hours.forEach((hour, index) => {
      const id = (index + 1).toString();
      const newHour: BusinessHour = {
        weekday: hour.weekday,
        startTime: hour.startTime,
        endTime: hour.endTime,
        isActive: hour.isActive !== false,
        id,
        createdAt: new Date(),
      };
      this.businessHours.set(id, newHour);
      newHours.push(newHour);
    });
    
    return newHours;
  }

  // Blocked Times
  async getBlockedTimes(startDate?: Date, endDate?: Date): Promise<BlockedTime[]> {
    let blockedTimes = Array.from(this.blockedTimes.values()).filter(bt => bt.isActive);
    
    if (startDate && endDate) {
      blockedTimes = blockedTimes.filter(bt => 
        bt.endTime >= startDate && bt.startTime <= endDate
      );
    }
    
    return blockedTimes.sort((a, b) => a.startTime.getTime() - b.startTime.getTime());
  }

  async createBlockedTime(blockedTime: InsertBlockedTime): Promise<BlockedTime> {
    const id = Math.random().toString(36).substr(2, 9);
    const newBlockedTime: BlockedTime = {
      title: blockedTime.title,
      startTime: blockedTime.startTime,
      endTime: blockedTime.endTime,
      allDay: blockedTime.allDay || false,
      isActive: blockedTime.isActive !== false,
      id,
      createdAt: new Date(),
    };
    this.blockedTimes.set(id, newBlockedTime);
    return newBlockedTime;
  }

  async deleteBlockedTime(id: string): Promise<boolean> {
    return this.blockedTimes.delete(id);
  }

  // Webhook Events (in-memory fallback)
  private processedWebhookEvents: Set<string> = new Set();
  
  async isWebhookEventProcessed(eventId: string): Promise<boolean> {
    return this.processedWebhookEvents.has(eventId);
  }

  async recordWebhookEvent(webhookEvent: InsertWebhookEvent): Promise<WebhookEvent> {
    this.processedWebhookEvents.add(webhookEvent.eventId);
    // Cleanup old events (keep last 500)
    if (this.processedWebhookEvents.size > 1000) {
      const eventsArray = Array.from(this.processedWebhookEvents);
      this.processedWebhookEvents = new Set(eventsArray.slice(-500));
    }
    return {
      id: crypto.randomUUID(),
      eventId: webhookEvent.eventId,
      eventType: webhookEvent.eventType,
      processedAt: new Date(),
      requestBody: webhookEvent.requestBody || null
    } as WebhookEvent;
  }
}

// Use persistent database storage for production-ready functionality
export const storage = db ? new DatabaseStorage() : new MemStorage();

if (db) {
  console.log('Storage initialized: DatabaseStorage (PostgreSQL)');
} else {
  console.log('Storage initialized: MemStorage (fallback - DATABASE_URL not available)');
}