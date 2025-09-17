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
  services,
  bookings,
  events,
  eventBookings,
  contacts
} from "@shared/schema";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { eq, desc, and, sql } from "drizzle-orm";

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
}

// For development, use in-memory storage with mock data
export class MemStorage implements IStorage {
  private services: Map<string, Service>;
  private bookings: Map<string, Booking>;
  private events: Map<string, Event>;
  private eventBookings: Map<string, EventBooking>;
  private contacts: Map<string, Contact>;

  constructor() {
    this.services = new Map();
    this.bookings = new Map();
    this.events = new Map();
    this.eventBookings = new Map();
    this.contacts = new Map();
    
    // Initialize with some mock services
    this.initializeMockData();
  }

  private initializeMockData() {
    const mockServices: Service[] = [
      {
        id: "1",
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
}

// For development, always use in-memory storage to avoid database setup issues
// TODO: Use DatabaseStorage only after running database migrations
export const storage = new MemStorage();

console.log('Storage initialized: MemStorage (forced for development)');