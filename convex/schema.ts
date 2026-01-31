import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  users: defineTable({
    name: v.string(),
    email: v.string(),
    role: v.union(v.literal("USER"), v.literal("ADMIN")),
    stripeCustomerId: v.optional(v.string()),
    avatarUrl: v.optional(v.string()), // Added based on frontend types
  }).index("by_email", ["email"]),

  venues: defineTable({
    name: v.string(),
    address: v.string(),
    city: v.string(),
    type: v.union(v.literal("PROCEDURAL"), v.literal("SVG_BASED")),
    capacity: v.number(),
    // For procedural venues
    rows: v.optional(v.number()),
    columns: v.optional(v.number()),
    // For SVG venues
    svgMapUrl: v.optional(v.string()),
    sections: v.optional(
      v.array(
        v.object({
          id: v.string(),
          name: v.string(),
          seatCount: v.number(),
          priceTierId: v.string(),
        })
      )
    ),
    priceTiers: v.optional(
      v.array(
        v.object({
          id: v.string(),
          name: v.string(),
          price: v.number(),
          color: v.string(),
        })
      )
    ),
  }),

  performers: defineTable({
    name: v.string(),
    bio: v.string(),
    type: v.union(
      v.literal("musician"),
      v.literal("band"),
      v.literal("comedian"),
      v.literal("athlete"),
      v.literal("actor")
    ),
    genre: v.string(),
    imageUrl: v.optional(v.string()),
  }).index("by_name", ["name"]),

  movies: defineTable({
    title: v.string(),
    director: v.string(),
    releaseDate: v.string(),
    genre: v.string(),
    description: v.string(),
    duration: v.string(), // e.g., "2h 30m"
    imageUrl: v.optional(v.string()),
  }).index("by_title", ["title"]),

  events: defineTable({
    name: v.string(),
    description: v.string(),
    type: v.union(
      v.literal("MOVIE"),
      v.literal("CONCERT"),
      v.literal("SPORTS_EVENT")
    ),
    status: v.union(
      v.literal("UPCOMING"),
      v.literal("ONGOING"),
      v.literal("COMPLETED"),
      v.literal("CANCELLED")
    ),
    imageUrl: v.string(),
    bannerUrl: v.optional(v.string()),
    date: v.number(), // Unix timestamp
    duration: v.number(), // minutes
    venueId: v.id("venues"),
    performerId: v.optional(v.id("performers")),
    movieId: v.optional(v.id("movies")),
    registrationMode: v.union(v.literal("SIMPLE"), v.literal("QUEUE")),
    availableSeats: v.number(),
    totalSeats: v.number(),
    isFeatured: v.boolean(),
    tags: v.optional(v.array(v.string())),
  }).index("by_status", ["status"])
    .index("by_performer", ["performerId"])
    .index("by_movie", ["movieId"]),

  seats: defineTable({
    eventId: v.id("events"),
    venueId: v.id("venues"),
    section: v.optional(v.string()),
    row: v.string(),
    number: v.number(),
    price: v.number(),
    status: v.union(
      v.literal("AVAILABLE"),
      v.literal("LOCKED"),
      v.literal("SOLD")
    ),
    lockedUntil: v.optional(v.number()),
    lockedByUserId: v.optional(v.id("users")),
  })
    .index("by_event", ["eventId"])
    .index("by_event_status", ["eventId", "status"]),

  waitingList: defineTable({
    eventId: v.id("events"),
    userId: v.id("users"),
    status: v.union(
      v.literal("WAITING"),
      v.literal("OFFERED"),
      v.literal("PURCHASED"),
      v.literal("EXPIRED"),
      v.literal("CANCELLED")
    ),
    offeredAt: v.optional(v.number()),
    expiresAt: v.optional(v.number()),
  })
    .index("by_event_status", ["eventId", "status"])
    .index("by_user_event", ["userId", "eventId"]),

  tickets: defineTable({
    eventId: v.id("events"),
    userId: v.id("users"),
    seatId: v.id("seats"),
    orderId: v.optional(v.id("orders")),
    status: v.union(
      v.literal("VALID"),
      v.literal("USED"),
      v.literal("REFUNDED"),
      v.literal("CANCELLED")
    ),
    qrCode: v.optional(v.string()),
    purchasedAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_event", ["eventId"])
    .index("by_order", ["orderId"])
    .index("by_purchased_at", ["purchasedAt"]),

  orders: defineTable({
    userId: v.id("users"),
    eventId: v.id("events"),
    totalAmount: v.number(),
    status: v.union(
      v.literal("PENDING"),
      v.literal("COMPLETED"),
      v.literal("FAILED"),
      v.literal("REFUNDED")
    ),
    paymentIntentId: v.optional(v.string()),
    purchasedAt: v.number(),
  }).index("by_user", ["userId"]),
});
