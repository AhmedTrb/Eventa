import { useState } from 'react';
import { AdminHeader } from '@/components/admin/AdminHeader';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Search,
  Ticket,
  Users,
  CheckCircle,
  XCircle,
  Clock,
  MapPin,
} from 'lucide-react';
import { format } from 'date-fns';

interface TicketData {
  id: string;
  eventName: string;
  userName: string;
  userEmail: string;
  seatInfo: string;
  status: 'confirmed' | 'pending' | 'failed' | 'used';
  purchaseDate: Date;
  price: number;
}

const mockTickets: TicketData[] = [
  { id: 'TKT-001', eventName: 'Summer Music Festival', userName: 'John Doe', userEmail: 'john@email.com', seatInfo: 'VIP Section A, Row 2', status: 'confirmed', purchaseDate: new Date('2026-01-02'), price: 150 },
  { id: 'TKT-002', eventName: 'Lakers vs Warriors', userName: 'Jane Smith', userEmail: 'jane@email.com', seatInfo: 'North Stand, Section 12', status: 'confirmed', purchaseDate: new Date('2026-01-01'), price: 85 },
  { id: 'TKT-003', eventName: 'Hamilton', userName: 'Bob Wilson', userEmail: 'bob@email.com', seatInfo: 'Orchestra, Row F-12', status: 'pending', purchaseDate: new Date('2026-01-03'), price: 200 },
  { id: 'TKT-004', eventName: 'The Dark Knight IMAX', userName: 'Sarah Connor', userEmail: 'sarah@email.com', seatInfo: 'Row H, Seat 15', status: 'used', purchaseDate: new Date('2025-12-28'), price: 25 },
  { id: 'TKT-005', eventName: 'Rock Legends Tour', userName: 'Mike Johnson', userEmail: 'mike@email.com', seatInfo: 'General Admission', status: 'failed', purchaseDate: new Date('2025-12-20'), price: 75 },
];

const statusColors = {
  confirmed: 'bg-success/10 text-success border-success/20',
  pending: 'bg-warning/10 text-warning border-warning/20',
  failed: 'bg-destructive/10 text-destructive border-destructive/20',
  used: 'bg-muted text-muted-foreground border-border',
};

const statusIcons = {
  confirmed: CheckCircle,
  pending: Clock,
  failed: XCircle,
  used: Ticket,
};

// Seat occupancy heatmap data
const seatOccupancy = [
  { section: 'VIP Front', total: 50, sold: 48, percentage: 96 },
  { section: 'Orchestra', total: 200, sold: 185, percentage: 92.5 },
  { section: 'Mezzanine', total: 150, sold: 120, percentage: 80 },
  { section: 'Balcony', total: 300, sold: 210, percentage: 70 },
  { section: 'Upper Tier', total: 400, sold: 240, percentage: 60 },
];

export default function AdminTicketsPage() {
  const [tickets] = useState<TicketData[]>(mockTickets);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [activeTab, setActiveTab] = useState('tickets');

  const filteredTickets = tickets.filter((ticket) => {
    const matchesSearch =
      ticket.eventName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ticket.userName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ticket.id.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || ticket.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getHeatmapColor = (percentage: number) => {
    if (percentage >= 90) return 'bg-destructive/80';
    if (percentage >= 75) return 'bg-accent/80';
    if (percentage >= 50) return 'bg-warning/80';
    return 'bg-secondary/60';
  };

  return (
    <div className="flex flex-col h-full">
      <AdminHeader title="Tickets & Registrations" subtitle="Track ticket sales and seat occupancy" />

      <div className="flex-1 p-6 space-y-6 overflow-y-auto">
        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="border-border">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="p-2 rounded-lg bg-accent/10">
                <Ticket className="h-5 w-5 text-accent" />
              </div>
              <div>
                <p className="text-2xl font-bold">{tickets.length}</p>
                <p className="text-sm text-muted-foreground">Total Tickets</p>
              </div>
            </CardContent>
          </Card>
          <Card className="border-border">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="p-2 rounded-lg bg-success/10">
                <CheckCircle className="h-5 w-5 text-success" />
              </div>
              <div>
                <p className="text-2xl font-bold">{tickets.filter(t => t.status === 'confirmed').length}</p>
                <p className="text-sm text-muted-foreground">Confirmed</p>
              </div>
            </CardContent>
          </Card>
          <Card className="border-border">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="p-2 rounded-lg bg-warning/10">
                <Clock className="h-5 w-5 text-warning" />
              </div>
              <div>
                <p className="text-2xl font-bold">{tickets.filter(t => t.status === 'pending').length}</p>
                <p className="text-sm text-muted-foreground">Pending</p>
              </div>
            </CardContent>
          </Card>
          <Card className="border-border">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="p-2 rounded-lg bg-muted">
                <Users className="h-5 w-5 text-muted-foreground" />
              </div>
              <div>
                <p className="text-2xl font-bold">${tickets.reduce((sum, t) => sum + (t.status !== 'failed' ? t.price : 0), 0)}</p>
                <p className="text-sm text-muted-foreground">Revenue</p>
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList>
            <TabsTrigger value="tickets">All Tickets</TabsTrigger>
            <TabsTrigger value="heatmap">Seat Occupancy</TabsTrigger>
          </TabsList>

          <TabsContent value="tickets" className="mt-6 space-y-4">
            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search tickets..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[140px]">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="confirmed">Confirmed</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="failed">Failed</SelectItem>
                  <SelectItem value="used">Used</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Tickets Table */}
            <Card className="border-border">
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow className="hover:bg-transparent">
                      <TableHead>Ticket ID</TableHead>
                      <TableHead>Event</TableHead>
                      <TableHead>User</TableHead>
                      <TableHead>Seat</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead className="text-right">Price</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredTickets.map((ticket) => {
                      const StatusIcon = statusIcons[ticket.status];
                      return (
                        <TableRow key={ticket.id}>
                          <TableCell className="font-mono text-sm">{ticket.id}</TableCell>
                          <TableCell className="font-medium">{ticket.eventName}</TableCell>
                          <TableCell>
                            <div>
                              <p className="text-sm">{ticket.userName}</p>
                              <p className="text-xs text-muted-foreground">{ticket.userEmail}</p>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                              <MapPin className="h-3.5 w-3.5" />
                              {ticket.seatInfo}
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge className={statusColors[ticket.status]} variant="outline">
                              <StatusIcon className="h-3 w-3 mr-1" />
                              {ticket.status}
                            </Badge>
                          </TableCell>
                          <TableCell>{format(ticket.purchaseDate, 'MMM d, yyyy')}</TableCell>
                          <TableCell className="text-right font-medium">${ticket.price}</TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="heatmap" className="mt-6">
            <Card className="border-border">
              <CardHeader>
                <CardTitle className="text-lg">Seat Occupancy Heatmap</CardTitle>
                <p className="text-sm text-muted-foreground">Visual representation of seat availability by section</p>
              </CardHeader>
              <CardContent className="space-y-4">
                {seatOccupancy.map((section) => (
                  <div key={section.section} className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="font-medium">{section.section}</span>
                      <span className="text-muted-foreground">
                        {section.sold} / {section.total} ({section.percentage}%)
                      </span>
                    </div>
                    <div className="h-8 bg-muted rounded-md overflow-hidden relative">
                      <div
                        className={`h-full ${getHeatmapColor(section.percentage)} transition-all duration-500`}
                        style={{ width: `${section.percentage}%` }}
                      />
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-xs font-medium text-foreground">
                          {section.total - section.sold} seats available
                        </span>
                      </div>
                    </div>
                  </div>
                ))}

                <div className="flex items-center gap-4 pt-4 border-t border-border">
                  <span className="text-sm text-muted-foreground">Legend:</span>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded bg-secondary/60" />
                    <span className="text-xs">&lt;50%</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded bg-warning/80" />
                    <span className="text-xs">50-75%</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded bg-accent/80" />
                    <span className="text-xs">75-90%</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded bg-destructive/80" />
                    <span className="text-xs">&gt;90%</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
