import { AdminHeader } from '@/components/admin/AdminHeader';
import { StatCard } from '@/components/admin/StatCard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import {
  Users,
  UserCheck,
  Calendar,
  Ticket,
  TrendingUp,
  Activity,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

const COLORS = ['hsl(32, 95%, 44%)', 'hsl(85, 76%, 27%)', 'hsl(0, 0%, 40%)', 'hsl(162, 83%, 24%)'];

export default function AdminOverviewPage() {
  const stats = useQuery(api.analytics.getDashboardStats);

  if (!stats) {
    return <div className="p-6">Loading dashboard data...</div>;
  }

  const { totalUsers, activeUsers, upcomingEvents, ticketsSoldToday, salesData, topEvents, venueUtilization, recentActivity } = stats;

  return (
    <div className="flex flex-col h-full">
      <AdminHeader title="Overview" subtitle="Welcome back. Here's what's happening today." />

      <div className="flex-1 p-6 space-y-6 overflow-y-auto">
        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Total Users"
            value={totalUsers.toLocaleString()}
            change="+12% from last month"
            changeType="positive"
            icon={Users}
          />
          <StatCard
            title="Active Users (7d)"
            value={activeUsers.toLocaleString()}
            change="+8% from last week"
            changeType="positive"
            icon={UserCheck}
            iconColor="text-secondary"
          />
          <StatCard
            title="Upcoming Events"
            value={upcomingEvents.toString()}
            change="3 starting today"
            changeType="neutral"
            icon={Calendar}
            iconColor="text-copper"
          />
          <StatCard
            title="Tickets Sold Today"
            value={ticketsSoldToday.toString()}
            change="+23% vs yesterday"
            changeType="positive"
            icon={Ticket}
            iconColor="text-success"
          />
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Ticket Sales Chart */}
          <Card className="lg:col-span-2 border-border">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg font-display font-semibold flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-accent" />
                Ticket Sales This Week
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={salesData}>
                    <defs>
                      <linearGradient id="ticketGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(32, 95%, 44%)" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="hsl(32, 95%, 44%)" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(40, 10%, 88%)" />
                    <XAxis dataKey="date" stroke="hsl(0, 0%, 40%)" fontSize={12} />
                    <YAxis stroke="hsl(0, 0%, 40%)" fontSize={12} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'hsl(0, 0%, 100%)',
                        border: '1px solid hsl(40, 10%, 88%)',
                        borderRadius: '8px',
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="tickets"
                      stroke="hsl(32, 95%, 44%)"
                      strokeWidth={2}
                      fill="url(#ticketGradient)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Venue Utilization */}
          <Card className="border-border">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg font-display font-semibold">
                Venue Utilization
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64 flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={venueUtilization}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={80}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {venueUtilization.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'hsl(0, 0%, 100%)',
                        border: '1px solid hsl(40, 10%, 88%)',
                        borderRadius: '8px',
                      }}
                      formatter={(value: number) => [`${value}%`, 'Utilization']}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="grid grid-cols-2 gap-2 mt-2">
                {venueUtilization.map((venue, index) => (
                  <div key={venue.name} className="flex items-center gap-2 text-xs">
                    <div
                      className="w-3 h-3 rounded-sm"
                      style={{ backgroundColor: COLORS[index % COLORS.length] }}
                    />
                    <span className="text-muted-foreground truncate">{venue.name}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Bottom Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Top Events */}
          <Card className="border-border">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg font-display font-semibold">
                Top Events by Popularity
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {topEvents.map((event, index) => (
                  <div key={event.name} className="flex items-center gap-4">
                    <span className="text-sm font-medium text-muted-foreground w-4">
                      {index + 1}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">
                        {event.name}
                      </p>
                      <div className="mt-1 h-2 bg-muted rounded-full overflow-hidden">
                        <div
                          className="h-full bg-accent rounded-full transition-all duration-500"
                          style={{ width: `${event.percentage}%` }}
                        />
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-foreground">{event.tickets}</p>
                      <p className="text-xs text-muted-foreground">{event.percentage}%</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Live Activity */}
          <Card className="border-border">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg font-display font-semibold flex items-center gap-2">
                <Activity className="h-5 w-5 text-success" />
                Recent Activity
                <span className="ml-auto relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-success"></span>
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {recentActivity?.map((activity) => (
                  <div
                    key={activity.id}
                    className="flex items-start gap-3 py-2 border-b border-border last:border-0"
                  >
                    <Badge
                      variant={
                        activity.type === 'sale' ? 'secondary' : 'default'
                      }
                      className="text-xs capitalize shrink-0"
                    >
                      {activity.type}
                    </Badge>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-foreground">{activity.message}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{activity.time}</p>
                    </div>
                  </div>
                ))}
                {recentActivity?.length === 0 && (
                  <p className="text-sm text-muted-foreground">No recent activity</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
