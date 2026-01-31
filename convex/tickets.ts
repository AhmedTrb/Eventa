import { v } from "convex/values";
import { query, mutation } from "./_generated/server";

export const getUserTickets = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const tickets = await ctx.db
      .query("tickets")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();

    // Enhance tickets with event data
    const enhancedTickets = await Promise.all(
      tickets.map(async (ticket) => {
        const event = await ctx.db.get(ticket.eventId);
        const seat = await ctx.db.get(ticket.seatId);
        return {
          ...ticket,
          event,
          seat,
        };
      })
    );

    return enhancedTickets;
  },
});

export const getById = query({
  args: { ticketId: v.id("tickets") },
  handler: async (ctx, args) => {
    const ticket = await ctx.db.get(args.ticketId);
    if (!ticket) return null;

    const event = await ctx.db.get(ticket.eventId);
    const seat = await ctx.db.get(ticket.seatId);

    return { ...ticket, event, seat };
  },
});

export const updateStatus = mutation({
  args: {
    ticketId: v.id("tickets"),
    status: v.union(
      v.literal("VALID"),
      v.literal("USED"),
      v.literal("REFUNDED"),
      v.literal("CANCELLED")
    ),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.ticketId, { status: args.status });
  },
});
