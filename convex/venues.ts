import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { checkAdmin } from "./auth";

export const createVenue = mutation({
  args: {
    name: v.string(),
    address: v.string(),
    city: v.string(),
    type: v.union(v.literal("PROCEDURAL"), v.literal("SVG_BASED")),
    capacity: v.number(),
    rows: v.optional(v.number()),
    columns: v.optional(v.number()),
    svgMapUrl: v.optional(v.string()),
    sections: v.optional(v.array(v.object({
      id: v.string(),
      name: v.string(),
      seatCount: v.number(),
      priceTierId: v.string(),
    }))),
    priceTiers: v.optional(v.array(v.object({
      id: v.string(),
      name: v.string(),
      price: v.number(),
      color: v.string(),
    }))),
  },
  handler: async (ctx, args) => {
    await checkAdmin(ctx);
    const venueId = await ctx.db.insert("venues", args);
    return venueId;
  },
});

export const updateVenue = mutation({
  args: {
    id: v.id("venues"),
    name: v.string(),
    address: v.string(),
    city: v.string(),
    type: v.union(v.literal("PROCEDURAL"), v.literal("SVG_BASED")),
    capacity: v.number(),
    rows: v.optional(v.number()),
    columns: v.optional(v.number()),
    svgMapUrl: v.optional(v.string()),
    sections: v.optional(v.array(v.object({
      id: v.string(),
      name: v.string(),
      seatCount: v.number(),
      priceTierId: v.string(),
    }))),
    priceTiers: v.optional(v.array(v.object({
      id: v.string(),
      name: v.string(),
      price: v.number(),
      color: v.string(),
    }))),
  },
  handler: async (ctx, args) => {
    await checkAdmin(ctx);
    const { id, ...data } = args;
    await ctx.db.patch(id, data);
  },
});

export const deleteVenue = mutation({
  args: { id: v.id("venues") },
  handler: async (ctx, args) => {
    await checkAdmin(ctx);
    await ctx.db.delete(args.id);
  },
});

export const getAll = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("venues").collect();
  },
});

export const getById = query({
  args: { id: v.id("venues") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id);
  },
});
