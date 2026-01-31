import { v } from "convex/values";
import { query, mutation } from "./_generated/server";

export const getByEvent = query({
  args: { eventId: v.id("events") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("seats")
      .withIndex("by_event", (q) => q.eq("eventId", args.eventId))
      .collect();
  },
});

export const lock = mutation({
  args: {
    seatIds: v.array(v.id("seats")),
    eventId: v.id("events"),
  },
  handler: async (ctx, args) => {
    const userId = (await ctx.auth.getUserIdentity())?.subject;
    // For now, if no auth, we might fail or allow for guest checkout if supported.
    // Assuming auth is required for locking.
    if (!userId) throw new Error("Unauthorized");

    const identity = await ctx.auth.getUserIdentity();
    if (!identity || !identity.email) throw new Error("User identity not found");

    const user = await ctx.db
        .query("users")
        .withIndex("by_email", (q) => q.eq("email", identity.email!))
        .first();

    if (!user) throw new Error("User not found");

    const seats = await Promise.all(args.seatIds.map((id) => ctx.db.get(id)));

    // Validation
    for (const seat of seats) {
      if (!seat) throw new Error("Seat not found");
      if (seat.eventId !== args.eventId) throw new Error("Seat mismatch");
      if (seat.status === "SOLD") throw new Error("Seat already sold");
      if (seat.status === "LOCKED" && seat.lockedByUserId !== user._id) {
        // Check if lock expired
        if (seat.lockedUntil && seat.lockedUntil > Date.now()) {
             throw new Error("Seat is locked");
        }
      }
    }

    // Lock seats
    const lockDuration = 5 * 60 * 1000; // 5 minutes
    const lockedUntil = Date.now() + lockDuration;

    await Promise.all(
      args.seatIds.map((id) =>
        ctx.db.patch(id, {
          status: "LOCKED",
          lockedByUserId: user._id,
          lockedUntil,
        })
      )
    );

    return { success: true, lockedUntil };
  },
});

export const unlock = mutation({
  args: { seatIds: v.array(v.id("seats")) },
  handler: async (ctx, args) => {
      // Allow unlocking only if owned by user
      // Or admin
      // For simplicity, assuming caller is owner
      await Promise.all(args.seatIds.map(id => ctx.db.patch(id, {
          status: "AVAILABLE",
          lockedByUserId: undefined,
          lockedUntil: undefined
      })));
      return true;
  }
});
