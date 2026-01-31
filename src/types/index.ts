// ============================================
// EVENT TICKETING PLATFORM - TYPE DEFINITIONS
// Backend-aligned enums and interfaces
// ============================================

// ==================== ENUMS ====================

export enum EventType {
  MOVIE = "MOVIE",
  CONCERT = "CONCERT",
  SPORTS_EVENT = "SPORTS_EVENT",
}

export enum EventStatus {
  UPCOMING = "UPCOMING",
  ONGOING = "ONGOING",
  COMPLETED = "COMPLETED",
  CANCELLED = "CANCELLED",
}

export enum VenueType {
  PROCEDURAL = "PROCEDURAL",
  SVG_BASED = "SVG_BASED",
}

export enum TicketStatus {
  PENDING = "PENDING",
  CONFIRMED = "CONFIRMED",
  CANCELLED = "CANCELLED",
}

export enum SeatStatus {
  AVAILABLE = "AVAILABLE",
  LOCKED = "LOCKED",
  SELECTED = "SELECTED",
  SOLD = "SOLD",
}

export enum UserRole {
  USER = "USER",
  ADMIN = "ADMIN",
}

export enum RegistrationMode {
  SIMPLE = "SIMPLE",
  QUEUE = "QUEUE",
}

export enum QueueStatus {
  WAITING = "WAITING",
  PROCESSING = "PROCESSING",
  CONFIRMED = "CONFIRMED",
  FAILED = "FAILED",
}

// ==================== USER ====================

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatarUrl?: string;
  createdAt: string;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

// ==================== VENUE ====================

export interface Venue {
  id: string;
  name: string;
  type: VenueType;
  address: string;
  city: string;
  capacity: number;
  rows?: number; // For PROCEDURAL venues
  columns?: number; // For PROCEDURAL venues
  svgMapUrl?: string; // For SVG_BASED venues
  sections?: VenueSection[]; // For SVG_BASED venues
}

export interface VenueSection {
  id: string;
  name: string;
  priceTier: PriceTier;
  seatCount: number;
}

export interface PriceTier {
  id: string;
  name: string;
  price: number;
  color: string; // For visual distinction on the map
}

// ==================== SEAT ====================

export interface Seat {
  id: string;
  row: string;
  number: number;
  sectionId?: string;
  status: SeatStatus;
  priceTier: PriceTier;
  lockedUntil?: string; // ISO timestamp for Redis TTL
  lockedBy?: string; // User ID who locked it
}

export interface SeatSelection {
  seats: Seat[];
  totalPrice: number;
  eventId: string;
}

// ==================== CONTENT ====================

export interface Performer {
  _id: string; // Convex ID
  id?: string; // For backward compatibility if needed
  name: string;
  bio: string;
  type: "musician" | "band" | "comedian" | "athlete" | "actor";
  genre: string;
  imageUrl?: string;
  assignedEvents?: number; // Computed on frontend or backend
}

export interface Movie {
  _id: string;
  id?: string;
  title: string;
  director: string;
  releaseDate: string;
  genre: string;
  description: string;
  duration: string;
  imageUrl?: string;
  assignedEvents?: number;
}

// ==================== EVENT ====================

export interface Event {
  _id: string;
  id: string;
  name: string;
  description: string;
  type: EventType;
  status: EventStatus;
  imageUrl: string;
  bannerUrl?: string;
  date: number; // Changed to number to match schema
  duration: number; // Duration in minutes
  venueId: string;
  venue?: Venue; // Optional because joined sometimes
  performerId?: string;
  movieId?: string;
  registrationMode: RegistrationMode;
  availableSeats: number;
  totalSeats: number;
  priceRange: {
    min: number;
    max: number;
  };
  isFeatured?: boolean;
  tags?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface EventFilters {
  type?: EventType;
  status?: EventStatus;
  venueId?: string;
  dateFrom?: string;
  dateTo?: string;
  search?: string;
}

// ==================== TICKET ====================

export interface Ticket {
  id: string;
  eventId: string;
  event: Event;
  userId: string;
  seats: Seat[];
  status: TicketStatus;
  bookingId: string;
  totalPrice: number;
  purchasedAt: string;
  qrCode?: string;
}

export interface Booking {
  id: string;
  userId: string;
  tickets: Ticket[];
  totalPrice: number;
  status: TicketStatus;
  createdAt: string;
}

// ==================== REGISTRATION ====================

export interface SimpleRegistrationRequest {
  eventId: string;
  seatIds: string[];
}

export interface SimpleRegistrationResponse {
  success: boolean;
  bookingId: string;
  tickets: Ticket[];
  message?: string;
}

export interface QueueRegistrationRequest {
  eventId: string;
  seatIds: string[];
}

export interface QueueRegistrationResponse {
  registrationId: string;
  queuePosition: number;
  estimatedWaitTime: number; // in seconds
  status: QueueStatus;
}

export interface QueueStatusUpdate {
  registrationId: string;
  queuePosition: number;
  status: QueueStatus;
  bookingId?: string;
  tickets?: Ticket[];
  errorMessage?: string;
}

// ==================== NOTIFICATIONS ====================

export interface Notification {
  id: string;
  type: "SEAT_LOCKED" | "BOOKING_CONFIRMED" | "BOOKING_FAILED" | "QUEUE_UPDATE";
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  data?: Record<string, unknown>;
}

// ==================== API RESPONSES ====================

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface ApiError {
  code: string;
  message: string;
  details?: Record<string, unknown>;
}

// ==================== WEBSOCKET ====================

export interface WebSocketMessage {
  type: "SEAT_UPDATE" | "QUEUE_UPDATE" | "NOTIFICATION" | "HEARTBEAT";
  payload: unknown;
  timestamp: string;
}

export interface SeatUpdatePayload {
  eventId: string;
  seats: Array<{
    id: string;
    status: SeatStatus;
    lockedUntil?: string;
  }>;
}
