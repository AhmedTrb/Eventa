import { v } from "convex/values";
import { query, mutation } from "./_generated/server";

export const getUserOrders = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("orders")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();
  },
});

export const create = mutation({
  args: {
    eventId: v.id("events"),
    seatIds: v.array(v.id("seats")),
    paymentIntentId: v.optional(v.string()), // For Stripe
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");
    
    const user = await ctx.db
        .query("users")
        .withIndex("by_email", (q) => q.eq("email", identity.email!))
        .first();

    if (!user) throw new Error("User not found");

    const seats = await Promise.all(args.seatIds.map((id) => ctx.db.get(id)));
    
    // Validate seats
    let totalAmount = 0;
    for (const seat of seats) {
        if (!seat) throw new Error("Seat not found");
        if (seat.eventId !== args.eventId) throw new Error("Seat mismatch");
        if (seat.status === "SOLD") throw new Error("Seat already sold");
        if (seat.status === "LOCKED") {
            if (seat.lockedByUserId !== user._id) throw new Error("Seat locked by another user");
            if (seat.lockedUntil && seat.lockedUntil < Date.now()) throw new Error("Lock expired");
        } else {
             // If not locked, we could allow immediate purchase if it's Simple mode, 
             // but usually we expect a lock first.
             // For simplicity, let's require lock or available.
             // If AVAILABLE, we should technically race-condition check, but Convex handles this transactionally.
        }
        totalAmount += seat.price;
    }

    // Create Order
    const orderId = await ctx.db.insert("orders", {
        userId: user._id,
        eventId: args.eventId,
        totalAmount,
        status: "COMPLETED", // Assuming successful payment for now
        paymentIntentId: args.paymentIntentId,
        purchasedAt: Date.now(),
    });

    // Create Tickets and Update Seats
    await Promise.all(seats.map(async (seat) => {
      if (!seat) {
        // This should have been caught in the validation loop, but for type safety:
        throw new Error("A seat was not found during ticket creation.");
      }
        await ctx.db.insert("tickets", {
            eventId: args.eventId,
            userId: user._id,
            seatId: seat._id,
            orderId,
            status: "VALID",
            purchasedAt: Date.now(),
            qrCode: `TKT-${orderId}-${seat._id}`, // Simple QR generation
        });

        await ctx.db.patch(seat._id, {
            status: "SOLD",
            lockedByUserId: undefined,
            lockedUntil: undefined,
        });
    }));

    return { success: true, orderId };
  },
});

export const createFromQueue = mutation({
  args: {
    waitingListEntryId: v.id("waitingList"),
    seatIds: v.array(v.id("seats")),
    paymentIntentId: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");

    const user = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", identity.email!))
      .first();
    if (!user) throw new Error("User not found");

    const waitingListEntry = await ctx.db.get(args.waitingListEntryId);
    if (!waitingListEntry) throw new Error("Waiting list entry not found");
    if (waitingListEntry.userId !== user._id) throw new Error("Not your queue entry");
    if (waitingListEntry.status !== "OFFERED") throw new Error("Not ready for purchase");

    const eventId = waitingListEntry.eventId;
    const seatIds = args.seatIds;

    const seats = await Promise.all(seatIds.map((id) => ctx.db.get(id)));
    
    let totalAmount = 0;
    for (const seat of seats) {
      if (!seat) throw new Error("Seat not found");
      if (seat.eventId !== eventId) throw new Error("Seat mismatch");
      if (seat.status === "SOLD") throw new Error("Seat already sold");
      totalAmount += seat.price;
    }

    const orderId = await ctx.db.insert("orders", {
      userId: user._id,
      eventId: eventId,
      totalAmount,
      status: "COMPLETED",
      paymentIntentId: args.paymentIntentId,
      purchasedAt: Date.now(),
    });

    await Promise.all(seats.map(async (seat) => {
      if (!seat) throw new Error("Seat not found");
      await ctx.db.insert("tickets", {
        eventId: eventId,
        userId: user._id,
        seatId: seat._id,
        orderId,
        status: "VALID",
        purchasedAt: Date.now(),
        qrCode: `TKT-${orderId}-${seat._id}`,
      });
      await ctx.db.patch(seat._id, { status: "SOLD" });
    }));

    await ctx.db.patch(waitingListEntry._id, { status: "PURCHASED" });

    return { success: true, orderId };
  },
});
