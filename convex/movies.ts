import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { checkAdmin } from "./auth";

export const getAll = query({
    args: {},
    handler: async (ctx) => {
        return await ctx.db.query("movies").collect();
    },
});

export const getById = query({
    args: { id: v.id("movies") },
    handler: async (ctx, args) => {
        return await ctx.db.get(args.id);
    },
});

export const create = mutation({
    args: {
        title: v.string(),
        director: v.string(),
        releaseDate: v.string(),
        genre: v.string(),
        description: v.string(),
        duration: v.string(),
        imageUrl: v.optional(v.string()),
    },
    handler: async (ctx, args) => {
        await checkAdmin(ctx);
        return await ctx.db.insert("movies", args);
    },
});

export const update = mutation({
    args: {
        id: v.id("movies"),
        title: v.string(),
        director: v.string(),
        releaseDate: v.string(),
        genre: v.string(),
        description: v.string(),
        duration: v.string(),
        imageUrl: v.optional(v.string()),
    },
    handler: async (ctx, args) => {
        await checkAdmin(ctx);
        const { id, ...data } = args;
        await ctx.db.patch(id, data);
    },
});

export const deleteMovie = mutation({
    args: { id: v.id("movies") },
    handler: async (ctx, args) => {
        await checkAdmin(ctx);
        await ctx.db.delete(args.id);
    },
});
