import { v } from "convex/values";
import { query, mutation } from "./_generated/server";

export const join = mutation({
  args: { eventId: v.id("events") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity || !identity.email) throw new Error("Unauthorized");
    
    const user = await ctx.db
        .query("users")
        .withIndex("by_email", (q) => q.eq("email", identity.email!))
        .first();
    
    if (!user) throw new Error("User not found");

    // Check if already in queue
    const existing = await ctx.db
      .query("waitingList")
      .withIndex("by_user_event", (q) =>
        q.eq("userId", user._id).eq("eventId", args.eventId)
      )
      .first();

    if (existing) return existing._id;

    // Add to queue
    const entryId = await ctx.db.insert("waitingList", {
      eventId: args.eventId,
      userId: user._id,
      status: "WAITING",
    });

    return entryId;
  },
});

export const getStatus = query({
  args: { eventId: v.id("events") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity || !identity.email) return null;

    const user = await ctx.db
        .query("users")
        .withIndex("by_email", (q) => q.eq("email", identity.email!))
        .first();

    if (!user) return null;

    const entry = await ctx.db
      .query("waitingList")
      .withIndex("by_user_event", (q) =>
        q.eq("userId", user._id).eq("eventId", args.eventId)
      )
      .first();

    if (!entry) return null;

    const totalInQueue = (await ctx.db
      .query("waitingList")
      .withIndex("by_event_status", (q) =>
        q.eq("eventId", args.eventId).eq("status", "WAITING")
      )
      .collect()).length;

    if (entry.status !== "WAITING") {
      return {
        queueStatus: entry.status === "OFFERED" ? "ready" : "expired",
        queuePosition: 0,
        totalInQueue,
        estimatedWaitTime: 0,
        waitingListEntryId: entry._id,
      };
    }

    // Calculate position
    // Count how many people joined before me for this event who are also WAITING
    const position = (await ctx.db
      .query("waitingList")
      .withIndex("by_event_status", (q) =>
        q
          .eq("eventId", args.eventId)
          .eq("status", "WAITING")
          .lt("_creationTime", entry._creationTime)
      )
      .collect()).length + 1;

    return {
      queueStatus: "waiting",
      queuePosition: position,
      totalInQueue,
      estimatedWaitTime: Math.ceil(position / 50) * 60,
      waitingListEntryId: entry._id,
    };
  },
});

export const leave = mutation({
  args: { eventId: v.id("events") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity || !identity.email) throw new Error("Unauthorized");

    const user = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", identity.email!))
      .first();

    if (!user) throw new Error("User not found");

    const entry = await ctx.db
      .query("waitingList")
      .withIndex("by_user_event", (q) =>
        q.eq("userId", user._id).eq("eventId", args.eventId)
      )
      .first();

    if (!entry) throw new Error("Not in queue");

    await ctx.db.patch(entry._id, { status: "EXPIRED" });
  },
});
