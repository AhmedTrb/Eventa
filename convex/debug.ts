import { mutation } from "./_generated/server";
import { v } from "convex/values";

/**
 * Temporary debug mutation to allow self-promotion to ADMIN.
 * This should be removed in production.
 */
export const promoteToAdmin = mutation({
    args: {},
    handler: async (ctx) => {
        const identity = await ctx.auth.getUserIdentity();
        if (!identity) throw new Error("Unauthorized");

        const user = await ctx.db
            .query("users")
            .withIndex("by_email", (q) => q.eq("email", identity.email!))
            .first();

        if (!user) {
            throw new Error("User not found");
        }

        await ctx.db.patch(user._id, { role: "ADMIN" });
        return "Success! You are now an Admin.";
    },
});
