import { v } from "convex/values";
import { query } from "./_generated/server";

export const getDashboardStats = query({
    args: {},
    handler: async (ctx) => {
        const now = Date.now();
        const oneDay = 24 * 60 * 60 * 1000;
        const sevenDaysAgo = now - 7 * oneDay;
        const startOfDay = new Date().setHours(0, 0, 0, 0);

        // 1. Total Users
        const users = await ctx.db.query("users").collect();
        const totalUsers = users.length;

        // 2. Active Users (7d) - Unique users who bought tickets
        const recentTickets = await ctx.db
            .query("tickets")
            .withIndex("by_purchased_at", (q) => q.gte("purchasedAt", sevenDaysAgo))
            .collect();

        const uniqueActiveUsers = new Set(recentTickets.map(t => t.userId)).size;

        // 3. Upcoming Events
        const upcomingEvents = await ctx.db
            .query("events")
            .withIndex("by_status", (q) => q.eq("status", "UPCOMING"))
            .collect();
        const upcomingEventsCount = upcomingEvents.length;

        // 4. Tickets Sold Today
        const ticketsToday = await ctx.db
            .query("tickets")
            .withIndex("by_purchased_at", (q) => q.gte("purchasedAt", startOfDay))
            .collect();
        const ticketsSoldToday = ticketsToday.length;

        // Revenue Today (approximate from tickets if no orders table query)
        // We have an orders table, let's use it for revenue if needed, but UI shows Tickets Sold.
        // The UI `AdminOverviewPage` shows "Revenue" in charts? No, "Ticket Sales This Week".

        // 5. Sales Chart Data (Last 7 days)
        const salesData = [];
        for (let i = 6; i >= 0; i--) {
            const dayStart = new Date(now - i * oneDay).setHours(0, 0, 0, 0);
            const dayEnd = new Date(now - i * oneDay).setHours(23, 59, 59, 999);

            // This is inefficient loop, but fine for small scale.
            // Better: use the 'recentTickets' array and bucket them.
            const dayTickets = recentTickets.filter(t => t.purchasedAt >= dayStart && t.purchasedAt <= dayEnd);

            salesData.push({
                date: new Date(dayStart).toLocaleDateString('en-US', { weekday: 'short' }),
                tickets: dayTickets.length,
                // revenue: dayTickets.reduce(...) // if needed
            });
        }

        // 6. Top Events (by ticket sales in last 7 days or all time? let's do all time for "Top Events")
        // Note: fetching ALL tickets is too heavy.
        // We'll stick to top events from the 'recentTickets' for "Trending".
        // Or we can query events and sort by `soldTickets` if we had that field. 
        // `events` table doesn't have `soldTickets`.
        // We can compute valid tickets for upcoming/ongoing events.
        const activeEvents = await ctx.db
            .query("events")
            .filter(q => q.or(q.eq(q.field("status"), "UPCOMING"), q.eq(q.field("status"), "ONGOING")))
            .collect();

        const topEvents = activeEvents.map(event => {
            // This is N+1 query, careful. limit to top 5?
            // But we can't sort without querying all.
            // Optimization: For now, just return a subset or empty if too many.
            // Actually, let's just use `totalSeats` - `availableSeats` to calculate sold.
            const sold = event.totalSeats - event.availableSeats;
            return {
                name: event.name,
                tickets: sold,
                percentage: event.totalSeats > 0 ? Math.round((sold / event.totalSeats) * 100) : 0
            };
        })
            .sort((a, b) => b.tickets - a.tickets)
            .slice(0, 5);

        // 7. Venue Utilization
        // Aggregate from topEvents? Or separate query?
        // Let's use the active events to calculate venue stats.
        // We require venue names.
        const venueStatsMap = new Map<string, { used: number, total: number }>();

        // We need venue details.
        // This requires fetching venues.
        // Let's just fetch all venues (usually small number).
        const venues = await ctx.db.query("venues").collect();
        const venueMap = new Map(venues.map(v => [v._id, v.name]));

        for (const event of activeEvents) {
            const venueName = venueMap.get(event.venueId) || "Unknown";
            const current = venueStatsMap.get(venueName) || { used: 0, total: 0 };
            current.used += (event.totalSeats - event.availableSeats);
            current.total += event.totalSeats;
            venueStatsMap.set(venueName, current);
        }

        const venueUtilization = Array.from(venueStatsMap.entries()).map(([name, stats]) => ({
            name,
            value: stats.total > 0 ? Math.round((stats.used / stats.total) * 100) : 0
        })).sort((a, b) => b.value - a.value).slice(0, 4);

        // 8. Recent Activity (Recent Ticket Sales)
        const recentSales = await ctx.db
            .query("tickets")
            .withIndex("by_purchased_at")
            .order("desc")
            .take(5);

        // We need to fetch event names for these tickets to make sense of them
        const recentActivity = await Promise.all(recentSales.map(async (t) => {
            const event = await ctx.db.get(t.eventId);
            const user = await ctx.db.get(t.userId);
            return {
                id: t._id,
                type: "sale" as const,
                message: `${user?.name || 'Unknown User'} bought a ticket for ${event?.name || 'Unknown Event'}`,
                time: new Date(t.purchasedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            };
        }));

        // 9. Peak Hours (Registrations by hour)
        const peakHoursMap = new Array(24).fill(0);
        // We can use the 'recentTickets' to estimate, or query all tickets (heavy).
        // For MVP, let's use recentTickets (last 7 days).
        for (const ticket of recentTickets) {
            const hour = new Date(ticket.purchasedAt).getHours();
            peakHoursMap[hour]++;
        }

        const peakHours = peakHoursMap.map((count, hour) => ({
            hour: `${hour}:00`,
            registrations: count
        }));

        return {
            totalUsers,
            activeUsers: uniqueActiveUsers,
            upcomingEvents: upcomingEventsCount,
            ticketsSoldToday,
            salesData,
            topEvents,
            venueUtilization,
            recentActivity,
            peakHours
        };
    },
});
