import { v } from "convex/values";
import { query, mutation } from "./_generated/server";

export const get = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      return null;
    }
    const user = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", identity.email!))
      .first();
    return user;
  },
});

export const getById = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.userId);
  },
});

export const sync = mutation({
  args: {
    name: v.string(),
    email: v.string(),
    avatarUrl: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const existingUser = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", args.email))
      .first();

    if (existingUser) {
      await ctx.db.patch(existingUser._id, {
        name: args.name,
        avatarUrl: args.avatarUrl,
      });
      return existingUser._id;
    }

    const newUserId = await ctx.db.insert("users", {
      name: args.name,
      email: args.email,
      role: "USER",
      avatarUrl: args.avatarUrl,
    });
    return newUserId;
  },
});

export const setRole = mutation({
  args: { userId: v.id("users"), role: v.union(v.literal("USER"), v.literal("ADMIN")) },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");

    const user = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", identity.email!))
      .first();

    if (!user || user.role !== "ADMIN") {
      throw new Error("Unauthorized: Only admins can set roles");
    }

    await ctx.db.patch(args.userId, { role: args.role });
  },
});
