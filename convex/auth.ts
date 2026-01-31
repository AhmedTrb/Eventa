import { MutationCtx, QueryCtx } from "./_generated/server";

export async function checkAdmin(ctx: QueryCtx | MutationCtx) {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
        throw new Error("Unauthorized");
    }

    const user = await ctx.db
        .query("users")
        .withIndex("by_email", (q) => q.eq("email", identity.email!))
        .first();

    if (!user || user.role !== "ADMIN") {
        throw new Error("Unauthorized: Admin access required");
    }

    return user;
}
