import { AdminHeader } from '@/components/admin/AdminHeader';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import {
  TrendingUp,
  Clock,
  Zap,
  Users,
  Percent,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from 'recharts';

export default function AdminAnalyticsPage() {
  const stats = useQuery(api.analytics.getDashboardStats);

  if (!stats) {
    return <div className="p-6">Loading analytics...</div>;
  }

  const { salesData, venueUtilization, peakHours } = stats;

  // Mock data for things we don't track yet
  const selloutSpeeds = [
    { event: 'Taylor Swift Concert', hours: 2.5, type: 'Concert' },
    { event: 'Lakers Finals Game 7', hours: 0.5, type: 'Sports' },
    { event: 'Hamilton Opening Night', hours: 4, type: 'Theatre' },
    { event: 'Comedy Night Special', hours: 48, type: 'Comedy' },
  ];

  // Using sales data as conversion proxy for now
  const conversionData = salesData.map(d => ({
    day: d.date,
    visits: d.tickets * 5, // Mock visits as 5x sales
    purchases: d.tickets
  }));

  const avgConversion = (
    conversionData.reduce((sum, d) => sum + (d.purchases / d.visits || 0) * 100, 0) / (conversionData.length || 1)
  ).toFixed(1);

  return (
    <div className="flex flex-col h-full">
      <AdminHeader title="Analytics" subtitle="Business insights and performance metrics" />

      <div className="flex-1 p-6 space-y-6 overflow-y-auto">
        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="border-border">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Conversion Rate</p>
                  <p className="text-2xl font-bold">{avgConversion}%</p>
                  <p className="text-xs text-success flex items-center gap-1 mt-1">
                    <ArrowUpRight className="h-3 w-3" />
                    +2.3% vs last week
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-accent/10">
                  <Percent className="h-6 w-6 text-accent" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-border">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Peak Hour</p>
                  {/* Find max peak hour */}
                  <p className="text-2xl font-bold">
                    {peakHours.reduce((max, p) => p.registrations > max.registrations ? p : max, peakHours[0] || { hour: '0:00', registrations: 0 }).hour}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">Based on recent activity</p>
                </div>
                <div className="p-3 rounded-lg bg-secondary/10">
                  <Clock className="h-6 w-6 text-secondary" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-border">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Avg Sellout Speed</p>
                  <p className="text-2xl font-bold">13.8h</p>
                  <p className="text-xs text-success flex items-center gap-1 mt-1">
                    <ArrowUpRight className="h-3 w-3" />
                    Faster than average
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-copper/10">
                  <Zap className="h-6 w-6 text-copper" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-border">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">User Retention</p>
                  <p className="text-2xl font-bold">68%</p>
                  <p className="text-xs text-destructive flex items-center gap-1 mt-1">
                    <ArrowDownRight className="h-3 w-3" />
                    -1.2% vs last month
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-success/10">
                  <Users className="h-6 w-6 text-success" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Conversion Chart */}
          <Card className="border-border">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg font-display font-semibold flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-accent" />
                Weekly Conversion Rate
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                Visitors vs purchases over the past week
              </p>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={conversionData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(40, 10%, 88%)" />
                    <XAxis dataKey="day" stroke="hsl(0, 0%, 40%)" fontSize={12} />
                    <YAxis stroke="hsl(0, 0%, 40%)" fontSize={12} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'hsl(0, 0%, 100%)',
                        border: '1px solid hsl(40, 10%, 88%)',
                        borderRadius: '8px',
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="visits"
                      stroke="hsl(0, 0%, 40%)"
                      strokeWidth={2}
                      dot={false}
                      name="Visits"
                    />
                    <Line
                      type="monotone"
                      dataKey="purchases"
                      stroke="hsl(32, 95%, 44%)"
                      strokeWidth={2}
                      dot={false}
                      name="Purchases"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Peak Registration Times */}
          <Card className="border-border">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg font-display font-semibold flex items-center gap-2">
                <Clock className="h-5 w-5 text-secondary" />
                Peak Registration Times
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                Best times to launch high-demand tickets
              </p>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={peakHours}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(40, 10%, 88%)" />
                    <XAxis dataKey="hour" stroke="hsl(0, 0%, 40%)" fontSize={12} />
                    <YAxis stroke="hsl(0, 0%, 40%)" fontSize={12} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'hsl(0, 0%, 100%)',
                        border: '1px solid hsl(40, 10%, 88%)',
                        borderRadius: '8px',
                      }}
                    />
                    <Bar
                      dataKey="registrations"
                      fill="hsl(85, 76%, 27%)"
                      radius={[4, 4, 0, 0]}
                      name="Registrations"
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Bottom Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Venue Utilization */}
          <Card className="border-border">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg font-display font-semibold">
                Venue Utilization
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                Average seat occupancy per venue
              </p>
            </CardHeader>
            <CardContent className="space-y-4">
              {venueUtilization.map((venue) => (
                <div key={venue.name} className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium">{venue.name}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-muted-foreground">{venue.value}%</span>
                    </div>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-accent rounded-full transition-all duration-500"
                      style={{ width: `${venue.value}%` }}
                    />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Sellout Speed */}
          <Card className="border-border">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg font-display font-semibold flex items-center gap-2">
                <Zap className="h-5 w-5 text-copper" />
                Fastest Sellouts
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                Time from ticket launch to sellout
              </p>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {selloutSpeeds.map((event, index) => (
                  <div
                    key={event.event}
                    className="flex items-center gap-4 py-2 border-b border-border last:border-0"
                  >
                    <span className="text-lg font-bold text-accent w-6">#{index + 1}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{event.event}</p>
                      <p className="text-xs text-muted-foreground">{event.type}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold">
                        {event.hours < 1 ? `${event.hours * 60} min` : `${event.hours}h`}
                      </p>
                      <p className="text-xs text-muted-foreground">to sellout</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
