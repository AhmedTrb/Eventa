import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { checkAdmin } from "./auth";

export const createEvent = mutation({
  args: {
    name: v.string(),
    description: v.string(),
    type: v.union(v.literal("MOVIE"), v.literal("CONCERT"), v.literal("SPORTS_EVENT")),
    status: v.union(
      v.literal("UPCOMING"),
      v.literal("ONGOING"),
      v.literal("COMPLETED"),
      v.literal("CANCELLED")
    ),
    imageUrl: v.string(),
    bannerUrl: v.optional(v.string()),
    date: v.number(),
    duration: v.number(),
    venueId: v.id("venues"),
    registrationMode: v.union(v.literal("SIMPLE"), v.literal("QUEUE")),
    availableSeats: v.number(),
    totalSeats: v.number(),
    isFeatured: v.boolean(),
    tags: v.optional(v.array(v.string())),
  },
  handler: async (ctx, args) => {
    await checkAdmin(ctx);
    return await ctx.db.insert("events", args);
  },
});

export const updateEvent = mutation({
  args: {
    id: v.id("events"),
    name: v.string(),
    description: v.string(),
    type: v.union(v.literal("MOVIE"), v.literal("CONCERT"), v.literal("SPORTS_EVENT")),
    status: v.union(
      v.literal("UPCOMING"),
      v.literal("ONGOING"),
      v.literal("COMPLETED"),
      v.literal("CANCELLED")
    ),
    imageUrl: v.string(),
    bannerUrl: v.optional(v.string()),
    date: v.number(),
    duration: v.number(),
    venueId: v.id("venues"),
    registrationMode: v.union(v.literal("SIMPLE"), v.literal("QUEUE")),
    availableSeats: v.number(),
    totalSeats: v.number(),
    isFeatured: v.boolean(),
    tags: v.optional(v.array(v.string())),
  },
  handler: async (ctx, args) => {
    await checkAdmin(ctx);
    const { id, ...data } = args;
    await ctx.db.patch(id, data);
  },
});

export const deleteEvent = mutation({
  args: { id: v.id("events") },
  handler: async (ctx, args) => {
    await checkAdmin(ctx);
    await ctx.db.delete(args.id);
  },
});

// Default price tiers for venues without defined tiers
const defaultPriceTiers = [
  { id: "vip", name: "VIP", price: 150, color: "#D97706" },
  { id: "premium", name: "Premium", price: 100, color: "#4D7C0F" },
  { id: "standard", name: "Standard", price: 50, color: "#6B7280" },
];

// Helper to calculate price range from venue
function calculatePriceRange(venue: { priceTiers?: Array<{ price: number }> } | null) {
  const tiers = venue?.priceTiers && venue.priceTiers.length > 0
    ? venue.priceTiers
    : defaultPriceTiers;
  const prices = tiers.map(t => t.price);
  return {
    min: Math.min(...prices),
    max: Math.max(...prices),
  };
}

// Get all events with optional type filter
export const getAll = query({
  args: {
    type: v.optional(v.union(
      v.literal("MOVIE"),
      v.literal("CONCERT"),
      v.literal("SPORTS_EVENT")
    )),
  },
  handler: async (ctx, args) => {
    let events = await ctx.db.query("events").collect();

    if (args.type) {
      events = events.filter(e => e.type === args.type);
    }

    // Join with venues and add priceRange
    const eventsWithVenues = await Promise.all(
      events.map(async (event) => {
        const venue = await ctx.db.get(event.venueId);
        return {
          ...event,
          venue: venue!,
          priceRange: calculatePriceRange(venue),
        };
      })
    );

    return eventsWithVenues;
  },
});

// Get single event by ID
export const get = query({
  args: { id: v.id("events") },
  handler: async (ctx, args) => {
    const event = await ctx.db.get(args.id);
    if (!event) return null;

    // Join with venue
    const venue = await ctx.db.get(event.venueId);
    return {
      ...event,
      venue: venue!,
      priceRange: calculatePriceRange(venue),
    };
  },
});

// Get featured events
export const getFeatured = query({
  args: {},
  handler: async (ctx) => {
    const events = await ctx.db.query("events").collect();
    const featuredEvents = events.filter((e) => e.isFeatured);

    // Join with venues and add priceRange
    const eventsWithVenues = await Promise.all(
      featuredEvents.map(async (event) => {
        const venue = await ctx.db.get(event.venueId);
        return {
          ...event,
          venue: venue!,
          priceRange: calculatePriceRange(venue),
        };
      })
    );

    return eventsWithVenues;
  },
});
