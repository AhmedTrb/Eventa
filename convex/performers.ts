import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { checkAdmin } from "./auth";

export const getAll = query({
    args: {},
    handler: async (ctx) => {
        return await ctx.db.query("performers").collect();
    },
});

export const getById = query({
    args: { id: v.id("performers") },
    handler: async (ctx, args) => {
        return await ctx.db.get(args.id);
    },
});

export const create = mutation({
    args: {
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
    },
    handler: async (ctx, args) => {
        await checkAdmin(ctx);
        return await ctx.db.insert("performers", args);
    },
});

export const update = mutation({
    args: {
        id: v.id("performers"),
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
    },
    handler: async (ctx, args) => {
        await checkAdmin(ctx);
        const { id, ...data } = args;
        await ctx.db.patch(id, data);
    },
});

export const deletePerformer = mutation({
    args: { id: v.id("performers") },
    handler: async (ctx, args) => {
        await checkAdmin(ctx);
        await ctx.db.delete(args.id);
    },
});
