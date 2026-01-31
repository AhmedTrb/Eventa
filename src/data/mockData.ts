import { Event, EventType, EventStatus, VenueType, RegistrationMode, Venue, PriceTier, Ticket, TicketStatus, Booking, User, UserRole, SeatStatus } from "@/types";

// ==================== MOCK VENUES ====================

const mockPriceTiers: PriceTier[] = [
  { id: "tier-1", name: "VIP", price: 500, color: "#D97706" },
  { id: "tier-2", name: "Premium", price: 250, color: "#4D7C0F" },
  { id: "tier-3", name: "Standard", price: 100, color: "#6B7280" },
];

export const mockVenues: Venue[] = [
  {
    id: "v1",
    name: "Madison Square Garden",
    type: VenueType.SVG_BASED,
    address: "4 Pennsylvania Plaza",
    city: "New York",
    capacity: 20000,
    sections: [
      { id: "s1", name: "North Stand", priceTier: mockPriceTiers[0], seatCount: 3000 },
      { id: "s2", name: "South Stand", priceTier: mockPriceTiers[0], seatCount: 3000 },
      { id: "s3", name: "East Stand", priceTier: mockPriceTiers[1], seatCount: 4000 },
      { id: "s4", name: "West Stand", priceTier: mockPriceTiers[1], seatCount: 4000 },
      { id: "s5", name: "NE Corner", priceTier: mockPriceTiers[2], seatCount: 1500 },
      { id: "s6", name: "NW Corner", priceTier: mockPriceTiers[2], seatCount: 1500 },
      { id: "s7", name: "SE Corner", priceTier: mockPriceTiers[2], seatCount: 1500 },
      { id: "s8", name: "SW Corner", priceTier: mockPriceTiers[2], seatCount: 1500 },
    ],
  },
  {
    id: "v2",
    name: "Crypto.com Arena",
    type: VenueType.SVG_BASED,
    address: "1111 S Figueroa St",
    city: "Los Angeles",
    capacity: 18000,
    sections: [
      { id: "s1", name: "North Stand", priceTier: mockPriceTiers[0], seatCount: 2500 },
      { id: "s2", name: "South Stand", priceTier: mockPriceTiers[0], seatCount: 2500 },
      { id: "s3", name: "East Stand", priceTier: mockPriceTiers[1], seatCount: 3500 },
      { id: "s4", name: "West Stand", priceTier: mockPriceTiers[1], seatCount: 3500 },
      { id: "s5", name: "NE Corner", priceTier: mockPriceTiers[2], seatCount: 1500 },
      { id: "s6", name: "NW Corner", priceTier: mockPriceTiers[2], seatCount: 1500 },
      { id: "s7", name: "SE Corner", priceTier: mockPriceTiers[2], seatCount: 1500 },
      { id: "s8", name: "SW Corner", priceTier: mockPriceTiers[2], seatCount: 1500 },
    ],
  },
  {
    id: "v3",
    name: "TCL Chinese Theatre",
    type: VenueType.PROCEDURAL,
    address: "6925 Hollywood Blvd",
    city: "Hollywood",
    capacity: 500,
    rows: 20,
    columns: 25,
  },
  {
    id: "v4",
    name: "Radio City Music Hall",
    type: VenueType.PROCEDURAL,
    address: "1260 6th Ave",
    city: "New York",
    capacity: 6000,
    rows: 50,
    columns: 120,
  },
];

// ==================== MOCK EVENTS ====================

export const mockEvents: Event[] = [
  {
    id: "evt-1",
    name: "Taylor Swift | The Eras Tour",
    description: "Experience the magic of Taylor Swift's record-breaking Eras Tour. A journey through all musical eras spanning her entire career.",
    type: EventType.CONCERT,
    status: EventStatus.UPCOMING,
    imageUrl: "https://images.unsplash.com/photo-1540039155733-5bb30b53aa14?w=800&h=500&fit=crop",
    bannerUrl: "https://images.unsplash.com/photo-1540039155733-5bb30b53aa14?w=1920&h=600&fit=crop",
    date: "2025-06-15T20:00:00Z",
    duration: 180,
    venue: mockVenues[0],
    registrationMode: RegistrationMode.QUEUE,
    availableSeats: 847,
    totalSeats: 20000,
    priceRange: { min: 149, max: 899 },
    isFeatured: true,
    tags: ["Pop", "Stadium Tour", "Live Music"],
    createdAt: "2024-01-01T00:00:00Z",
    updatedAt: "2024-01-01T00:00:00Z",
  },
  {
    id: "evt-2",
    name: "NBA Finals 2025 - Game 7",
    description: "The ultimate showdown. Watch history unfold as two titans battle for the championship in Game 7.",
    type: EventType.SPORTS_EVENT,
    status: EventStatus.UPCOMING,
    imageUrl: "https://images.unsplash.com/photo-1546519638-68e109498ffc?w=800&h=500&fit=crop",
    bannerUrl: "https://images.unsplash.com/photo-1546519638-68e109498ffc?w=1920&h=600&fit=crop",
    date: "2025-06-20T21:00:00Z",
    duration: 180,
    venue: mockVenues[1],
    registrationMode: RegistrationMode.QUEUE,
    availableSeats: 0,
    totalSeats: 18000,
    priceRange: { min: 500, max: 5000 },
    isFeatured: true,
    tags: ["Basketball", "Finals", "Championship"],
    createdAt: "2024-01-01T00:00:00Z",
    updatedAt: "2024-01-01T00:00:00Z",
  },
  {
    id: "evt-3",
    name: "Dune: Part Three - IMAX Premiere",
    description: "Be among the first to witness the epic conclusion to Denis Villeneuve's Dune saga on the world's largest IMAX screen.",
    type: EventType.MOVIE,
    status: EventStatus.UPCOMING,
    imageUrl: "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=800&h=500&fit=crop",
    bannerUrl: "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=1920&h=600&fit=crop",
    date: "2025-07-01T19:00:00Z",
    duration: 165,
    venue: mockVenues[2],
    registrationMode: RegistrationMode.SIMPLE,
    availableSeats: 42,
    totalSeats: 500,
    priceRange: { min: 35, max: 75 },
    isFeatured: false,
    tags: ["Sci-Fi", "IMAX", "Premiere"],
    createdAt: "2024-01-01T00:00:00Z",
    updatedAt: "2024-01-01T00:00:00Z",
  },
  {
    id: "evt-4",
    name: "Coldplay - Music of the Spheres",
    description: "An interstellar journey of music, lights, and emotion. Coldplay's most ambitious tour yet.",
    type: EventType.CONCERT,
    status: EventStatus.UPCOMING,
    imageUrl: "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=800&h=500&fit=crop",
    bannerUrl: "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=1920&h=600&fit=crop",
    date: "2025-08-10T20:30:00Z",
    duration: 150,
    venue: mockVenues[0],
    registrationMode: RegistrationMode.QUEUE,
    availableSeats: 5420,
    totalSeats: 20000,
    priceRange: { min: 95, max: 450 },
    isFeatured: true,
    tags: ["Rock", "Alternative", "Light Show"],
    createdAt: "2024-01-01T00:00:00Z",
    updatedAt: "2024-01-01T00:00:00Z",
  },
  {
    id: "evt-5",
    name: "UFC 310 - Championship Night",
    description: "Two title fights headline the biggest UFC event of the year. Witness combat sports at its finest.",
    type: EventType.SPORTS_EVENT,
    status: EventStatus.ONGOING,
    imageUrl: "https://images.unsplash.com/photo-1549719386-74dfcbf7dbed?w=800&h=500&fit=crop",
    bannerUrl: "https://images.unsplash.com/photo-1549719386-74dfcbf7dbed?w=1920&h=600&fit=crop",
    date: "2025-01-02T22:00:00Z",
    duration: 240,
    venue: mockVenues[1],
    registrationMode: RegistrationMode.SIMPLE,
    availableSeats: 234,
    totalSeats: 18000,
    priceRange: { min: 200, max: 2500 },
    isFeatured: false,
    tags: ["MMA", "UFC", "Championship"],
    createdAt: "2024-01-01T00:00:00Z",
    updatedAt: "2024-01-01T00:00:00Z",
  },
  {
    id: "evt-6",
    name: "The Phantom of the Opera - Final Run",
    description: "Experience the legendary Broadway musical one last time before it closes forever.",
    type: EventType.CONCERT,
    status: EventStatus.UPCOMING,
    imageUrl: "https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?w=800&h=500&fit=crop",
    bannerUrl: "https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?w=1920&h=600&fit=crop",
    date: "2025-09-15T19:30:00Z",
    duration: 150,
    venue: mockVenues[3],
    registrationMode: RegistrationMode.SIMPLE,
    availableSeats: 1200,
    totalSeats: 6000,
    priceRange: { min: 79, max: 350 },
    isFeatured: false,
    tags: ["Musical", "Broadway", "Theater"],
    createdAt: "2024-01-01T00:00:00Z",
    updatedAt: "2024-01-01T00:00:00Z",
  },
];

// ==================== MOCK USER ====================

export const mockUser: User = {
  id: "user-1",
  name: "Alex Johnson",
  email: "alex.johnson@example.com",
  role: UserRole.USER,
  avatarUrl: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop",
  createdAt: "2024-06-01T00:00:00Z",
};

export const mockAdminUser: User = {
  id: "admin-1",
  name: "Sarah Admin",
  email: "sarah.admin@eventa.com",
  role: UserRole.ADMIN,
  avatarUrl: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop",
  createdAt: "2023-01-01T00:00:00Z",
};

// ==================== MOCK TICKETS ====================

export const mockTickets: Ticket[] = [
  {
    id: "tkt-1",
    eventId: "evt-4",
    event: mockEvents[3],
    userId: "user-1",
    seats: [
      { id: "seat-1", row: "A", number: 15, status: SeatStatus.SOLD, priceTier: mockPriceTiers[0] },
      { id: "seat-2", row: "A", number: 16, status: SeatStatus.SOLD, priceTier: mockPriceTiers[0] },
    ],
    status: TicketStatus.CONFIRMED,
    bookingId: "book-1",
    totalPrice: 1000,
    purchasedAt: "2024-12-15T10:30:00Z",
    qrCode: "EVENTA-TKT-001-A15A16",
  },
  {
    id: "tkt-2",
    eventId: "evt-6",
    event: mockEvents[5],
    userId: "user-1",
    seats: [
      { id: "seat-3", row: "C", number: 8, status: SeatStatus.SOLD, priceTier: mockPriceTiers[1] },
    ],
    status: TicketStatus.CONFIRMED,
    bookingId: "book-2",
    totalPrice: 250,
    purchasedAt: "2024-12-20T14:00:00Z",
    qrCode: "EVENTA-TKT-002-C8",
  },
  {
    id: "tkt-3",
    eventId: "evt-1",
    event: mockEvents[0],
    userId: "user-1",
    seats: [
      { id: "seat-4", row: "B", number: 22, status: SeatStatus.SOLD, priceTier: mockPriceTiers[0] },
      { id: "seat-5", row: "B", number: 23, status: SeatStatus.SOLD, priceTier: mockPriceTiers[0] },
      { id: "seat-6", row: "B", number: 24, status: SeatStatus.SOLD, priceTier: mockPriceTiers[0] },
    ],
    status: TicketStatus.PENDING,
    bookingId: "book-3",
    totalPrice: 1500,
    purchasedAt: "2025-01-01T09:00:00Z",
  },
];

export const mockBookings: Booking[] = [
  {
    id: "book-1",
    userId: "user-1",
    tickets: [mockTickets[0]],
    totalPrice: 1000,
    status: TicketStatus.CONFIRMED,
    createdAt: "2024-12-15T10:30:00Z",
  },
  {
    id: "book-2",
    userId: "user-1",
    tickets: [mockTickets[1]],
    totalPrice: 250,
    status: TicketStatus.CONFIRMED,
    createdAt: "2024-12-20T14:00:00Z",
  },
  {
    id: "book-3",
    userId: "user-1",
    tickets: [mockTickets[2]],
    totalPrice: 1500,
    status: TicketStatus.PENDING,
    createdAt: "2025-01-01T09:00:00Z",
  },
];

// ==================== API SIMULATION FUNCTIONS ====================

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const api = {
  // Events
  async getEvents(filters?: { type?: EventType; status?: EventStatus }): Promise<Event[]> {
    await delay(500);
    let events = [...mockEvents];
    if (filters?.type) {
      events = events.filter(e => e.type === filters.type);
    }
    if (filters?.status) {
      events = events.filter(e => e.status === filters.status);
    }
    return events;
  },

  async getFeaturedEvents(): Promise<Event[]> {
    await delay(300);
    return mockEvents.filter(e => e.isFeatured);
  },

  async getEvent(id: string): Promise<Event | null> {
    await delay(400);
    return mockEvents.find(e => e.id === id) || null;
  },

  // Venues
  async getVenues(): Promise<Venue[]> {
    await delay(300);
    return mockVenues;
  },

  async getVenue(id: string): Promise<Venue | null> {
    await delay(300);
    return mockVenues.find(v => v.id === id) || null;
  },

  // Tickets
  async getUserTickets(userId: string): Promise<Ticket[]> {
    await delay(400);
    return mockTickets.filter(t => t.userId === userId);
  },

  async getUserBookings(userId: string): Promise<Booking[]> {
    await delay(400);
    return mockBookings.filter(b => b.userId === userId);
  },

  // User
  async getUser(): Promise<User | null> {
    await delay(200);
    return mockUser;
  },
};
