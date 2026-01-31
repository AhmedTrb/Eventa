// ============================================
// API SERVICE - Backend-Ready Architecture
// All API calls go through this service
// ============================================

import { 
  Event, 
  EventFilters, 
  Venue, 
  Ticket, 
  Booking, 
  User,
  PaginatedResponse,
  SimpleRegistrationRequest,
  SimpleRegistrationResponse,
  QueueRegistrationRequest,
  QueueRegistrationResponse,
  Seat,
  TicketStatus,
  SeatStatus,
  QueueStatus,
} from "@/types";
import { 
  mockEvents, 
  mockVenues, 
  mockTickets, 
  mockBookings, 
  mockUser 
} from "@/data/mockData";

// Base API configuration
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "/api";

// Simulated delay for mock mode
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Generic fetch wrapper for real API calls
async function fetchApi<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  
  const response = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: "An error occurred" }));
    throw new Error(error.message || `HTTP ${response.status}`);
  }

  return response.json();
}

// ==================== EVENTS API ====================

export const eventsApi = {
  async getAll(filters?: EventFilters): Promise<Event[]> {
    // Mock implementation
    await delay(500);
    let events = [...mockEvents];
    
    if (filters?.type) {
      events = events.filter(e => e.type === filters.type);
    }
    if (filters?.status) {
      events = events.filter(e => e.status === filters.status);
    }
    if (filters?.search) {
      const search = filters.search.toLowerCase();
      events = events.filter(e => 
        e.name.toLowerCase().includes(search) || 
        e.description.toLowerCase().includes(search)
      );
    }
    
    return events;
    
    // Real API call would be:
    // const params = new URLSearchParams(filters as Record<string, string>);
    // return fetchApi<Event[]>(`/events?${params}`);
  },

  async getById(id: string): Promise<Event | null> {
    await delay(400);
    return mockEvents.find(e => e.id === id) || null;
    
    // return fetchApi<Event>(`/events/${id}`);
  },

  async getFeatured(): Promise<Event[]> {
    await delay(300);
    return mockEvents.filter(e => e.isFeatured);
    
    // return fetchApi<Event[]>("/events/featured");
  },

  async getPaginated(page: number, pageSize: number): Promise<PaginatedResponse<Event>> {
    await delay(500);
    const start = (page - 1) * pageSize;
    const items = mockEvents.slice(start, start + pageSize);
    
    return {
      items,
      total: mockEvents.length,
      page,
      pageSize,
      totalPages: Math.ceil(mockEvents.length / pageSize),
    };
    
    // return fetchApi<PaginatedResponse<Event>>(`/events?page=${page}&pageSize=${pageSize}`);
  },
};

// ==================== VENUES API ====================

export const venuesApi = {
  async getAll(): Promise<Venue[]> {
    await delay(300);
    return mockVenues;
    
    // return fetchApi<Venue[]>("/venues");
  },

  async getById(id: string): Promise<Venue | null> {
    await delay(300);
    return mockVenues.find(v => v.id === id) || null;
    
    // return fetchApi<Venue>(`/venues/${id}`);
  },
};

// ==================== TICKETS API ====================

export const ticketsApi = {
  async getUserTickets(userId: string): Promise<Ticket[]> {
    await delay(400);
    return mockTickets.filter(t => t.userId === userId);
    
    // return fetchApi<Ticket[]>(`/users/${userId}/tickets`);
  },

  async getById(ticketId: string): Promise<Ticket | null> {
    await delay(300);
    return mockTickets.find(t => t.id === ticketId) || null;
    
    // return fetchApi<Ticket>(`/tickets/${ticketId}`);
  },
};

// ==================== BOOKINGS API ====================

export const bookingsApi = {
  async getUserBookings(userId: string): Promise<Booking[]> {
    await delay(400);
    return mockBookings.filter(b => b.userId === userId);
    
    // return fetchApi<Booking[]>(`/users/${userId}/bookings`);
  },

  async create(data: { eventId: string; seatIds: string[]; userId: string }): Promise<Booking> {
    await delay(1000);
    
    // Mock booking creation
    const newBooking: Booking = {
      id: `book-${Date.now()}`,
      userId: data.userId,
      tickets: [],
      totalPrice: 0,
      status: TicketStatus.CONFIRMED,
      createdAt: new Date().toISOString(),
    };
    
    return newBooking;
    
    // return fetchApi<Booking>("/bookings", {
    //   method: "POST",
    //   body: JSON.stringify(data),
    // });
  },
};

// ==================== SEATS API ====================

export const seatsApi = {
  async getEventSeats(eventId: string): Promise<Seat[]> {
    await delay(500);
    
    // Generate mock seats for the event
    const event = mockEvents.find(e => e.id === eventId);
    if (!event) return [];
    
    const seats: Seat[] = [];
    const venue = event.venue;
    
    if (venue.rows && venue.columns) {
      for (let r = 0; r < venue.rows; r++) {
        for (let c = 0; c < venue.columns; c++) {
          seats.push({
            id: `seat-${r}-${c}`,
            row: String.fromCharCode(65 + r),
            number: c + 1,
            status: Math.random() > 0.3 ? SeatStatus.AVAILABLE : SeatStatus.SOLD,
            priceTier: {
              id: "tier-1",
              name: r < 5 ? "VIP" : r < 10 ? "Premium" : "Standard",
              price: r < 5 ? 500 : r < 10 ? 250 : 100,
              color: r < 5 ? "#D97706" : r < 10 ? "#4D7C0F" : "#6B7280",
            },
          });
        }
      }
    }
    
    return seats;
    
    // return fetchApi<Seat[]>(`/events/${eventId}/seats`);
  },

  async lockSeats(seatIds: string[], userId: string): Promise<{ success: boolean; lockedUntil: string }> {
    await delay(500);
    
    return {
      success: true,
      lockedUntil: new Date(Date.now() + 300000).toISOString(), // 5 minutes
    };
    
    // return fetchApi<{ success: boolean; lockedUntil: string }>("/seats/lock", {
    //   method: "POST",
    //   body: JSON.stringify({ seatIds, userId }),
    // });
  },

  async unlockSeats(seatIds: string[]): Promise<{ success: boolean }> {
    await delay(300);
    return { success: true };
    
    // return fetchApi<{ success: boolean }>("/seats/unlock", {
    //   method: "POST",
    //   body: JSON.stringify({ seatIds }),
    // });
  },
};

// ==================== REGISTRATION API ====================

export const registrationApi = {
  async simpleRegister(request: SimpleRegistrationRequest): Promise<SimpleRegistrationResponse> {
    await delay(1500);
    
    return {
      success: true,
      bookingId: `book-${Date.now()}`,
      tickets: [],
      message: "Registration successful",
    };
    
    // return fetchApi<SimpleRegistrationResponse>("/registration/simple", {
    //   method: "POST",
    //   body: JSON.stringify(request),
    // });
  },

  async queueRegister(request: QueueRegistrationRequest): Promise<QueueRegistrationResponse> {
    await delay(500);
    
    return {
      registrationId: `reg-${Date.now()}`,
      queuePosition: Math.floor(Math.random() * 100) + 1,
      estimatedWaitTime: Math.floor(Math.random() * 300) + 60,
      status: QueueStatus.WAITING,
    };
    
    // return fetchApi<QueueRegistrationResponse>("/registration/queue", {
    //   method: "POST",
    //   body: JSON.stringify(request),
    // });
  },
};

// ==================== USER API ====================

export const userApi = {
  async getCurrent(): Promise<User | null> {
    await delay(200);
    return mockUser;
    
    // return fetchApi<User>("/users/me");
  },

  async updateProfile(data: Partial<User>): Promise<User> {
    await delay(500);
    return { ...mockUser, ...data };
    
    // return fetchApi<User>("/users/me", {
    //   method: "PATCH",
    //   body: JSON.stringify(data),
    // });
  },
};

// ==================== ADMIN API ====================

export const adminApi = {
  async getDashboardStats(): Promise<{
    totalUsers: number;
    activeUsers: number;
    upcomingEvents: number;
    ticketsSoldToday: number;
    ticketsSoldWeek: number;
    revenue: number;
  }> {
    await delay(500);
    return {
      totalUsers: 12458,
      activeUsers: 3247,
      upcomingEvents: 24,
      ticketsSoldToday: 847,
      ticketsSoldWeek: 4521,
      revenue: 125000,
    };
  },

  async getAnalytics(startDate: string, endDate: string): Promise<{
    conversionRate: number;
    peakHour: string;
    avgSelloutSpeed: number;
    userRetention: number;
  }> {
    await delay(500);
    return {
      conversionRate: 0.68,
      peakHour: "7:00 PM",
      avgSelloutSpeed: 2.5,
      userRetention: 0.73,
    };
  },

  async getSystemHealth(): Promise<{
    registration: "healthy" | "degraded" | "down";
    queue: "low" | "medium" | "high";
    email: "healthy" | "degraded" | "down";
    websocket: "connected" | "disconnected";
  }> {
    await delay(300);
    return {
      registration: "healthy",
      queue: "low",
      email: "healthy",
      websocket: "connected",
    };
  },
};

// Export all APIs
export const api = {
  events: eventsApi,
  venues: venuesApi,
  tickets: ticketsApi,
  bookings: bookingsApi,
  seats: seatsApi,
  registration: registrationApi,
  user: userApi,
  admin: adminApi,
};

export default api;
