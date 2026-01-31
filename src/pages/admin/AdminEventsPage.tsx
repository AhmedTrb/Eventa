import { useState } from 'react';
import { useQuery, useMutation } from 'convex/react';
import { api } from '../../../convex/_generated/api';
import { Doc, Id } from '../../../convex/_generated/dataModel';
import { AdminHeader } from '@/components/admin/AdminHeader';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/components/ui/use-toast';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Plus,
  Search,
  MoreHorizontal,
  Edit,
  Trash2,
  Eye,
  AlertTriangle,
  Calendar,
  MapPin,
  Users,
} from 'lucide-react';
import { format } from 'date-fns';

const statusColors = {
  UPCOMING: 'bg-secondary/10 text-secondary border-secondary/20',
  CANCELLED: 'bg-destructive/10 text-destructive border-destructive/20',
  COMPLETED: 'bg-muted text-muted-foreground border-border',
  ONGOING: 'bg-primary/10 text-primary border-primary/20',
};

const typeLabels = {
  CONCERT: 'Concert',
  SPORTS_EVENT: 'Sports',
  MOVIE: 'Movie',
  THEATRE: 'Theatre', // Convex schema doesn't have THEATRE in union but UI had it. Schema has MOVIE, CONCERT, SPORTS_EVENT.
};

export default function AdminEventsPage() {
  const { toast } = useToast();
  const events = useQuery(api.events.getAll, {});
  const venues = useQuery(api.venues.getAll);
  const createEvent = useMutation(api.events.createEvent);
  const cancelEvent = useMutation(api.events.updateEvent); // Using update to set status to CANCELLED for now or delete
  const deleteEvent = useMutation(api.events.deleteEvent);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    type: "CONCERT",
    venueId: "",
    date: "",
    totalSeats: 100,
    imageUrl: "https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&q=80&w=1000",
  });

  const handleCreateEvent = async () => {
    try {
      if (!formData.venueId) {
        toast({ title: "Error", description: "Please select a venue", variant: "destructive" });
        return;
      }

      const venue = venues?.find(v => v._id === formData.venueId);
      const capacity = venue?.capacity || 100;

      await createEvent({
        name: formData.name,
        description: formData.description,
        type: formData.type as any,
        status: "UPCOMING",
        imageUrl: formData.imageUrl,
        date: new Date(formData.date).getTime(),
        duration: 120, // Default 2 hours
        venueId: formData.venueId as Id<"venues">,
        registrationMode: "SIMPLE",
        availableSeats: Number(formData.totalSeats) || capacity,
        totalSeats: Number(formData.totalSeats) || capacity,
        isFeatured: false,
      });
      setIsCreateOpen(false);
      toast({ title: "Success", description: "Event created successfully" });
    } catch (error) {
      console.error(error);
      toast({ title: "Error", description: "Failed to create event", variant: "destructive" });
    }
  };

  const handleDelete = async (id: Id<"events">) => {
    if (!confirm("Are you sure you want to delete this event?")) return;
    try {
      await deleteEvent({ id });
      toast({ title: "Success", description: "Event deleted" });
    } catch (error) {
      toast({ title: "Error", description: "Failed to delete event", variant: "destructive" });
    }
  };

  const filteredEvents = events?.filter((event) => {
    const matchesSearch = event.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || event.status === statusFilter;
    const matchesType = typeFilter === 'all' || event.type === typeFilter;
    return matchesSearch && matchesStatus && matchesType;
  }) || [];

  if (!events || !venues) return <div>Loading...</div>;

  return (
    <div className="flex flex-col h-full">
      <AdminHeader title="Event Management" subtitle="Create, edit, and manage all events" />

      <div className="flex-1 p-6 space-y-6 overflow-y-auto">
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          <div className="flex flex-1 gap-3 w-full sm:w-auto">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search events..."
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
                <SelectItem value="UPCOMING">Upcoming</SelectItem>
                <SelectItem value="COMPLETED">Completed</SelectItem>
                <SelectItem value="CANCELLED">Cancelled</SelectItem>
              </SelectContent>
            </Select>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-[140px]">
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="CONCERT">Concert</SelectItem>
                <SelectItem value="SPORTS_EVENT">Sports</SelectItem>
                <SelectItem value="MOVIE">Movie</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            <DialogTrigger asChild>
              <Button className="bg-accent hover:bg-accent/90 text-accent-foreground">
                <Plus className="h-4 w-4 mr-2" />
                Create Event
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg overflow-y-auto max-h-[90vh]">
              <DialogHeader>
                <DialogTitle>Create New Event</DialogTitle>
                <DialogDescription>
                  Fill in the details to create a new event.
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label>Event Name</Label>
                  <Input
                    value={formData.name}
                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Enter event name"
                  />
                </div>
                <div className="grid gap-2">
                  <Label>Description</Label>
                  <Textarea
                    value={formData.description}
                    onChange={e => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Event description..."
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label>Event Type</Label>
                    <Select
                      value={formData.type}
                      onValueChange={v => setFormData({ ...formData, type: v })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="CONCERT">Concert</SelectItem>
                        <SelectItem value="SPORTS_EVENT">Sports</SelectItem>
                        <SelectItem value="MOVIE">Movie</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid gap-2">
                    <Label>Venue</Label>
                    <Select
                      value={formData.venueId}
                      onValueChange={v => setFormData({ ...formData, venueId: v })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select venue" />
                      </SelectTrigger>
                      <SelectContent>
                        {venues.map(v => (
                          <SelectItem key={v._id} value={v._id}>{v.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label>Date & Time</Label>
                    <Input
                      type="datetime-local"
                      value={formData.date}
                      onChange={e => setFormData({ ...formData, date: e.target.value })}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label>Capacity Override</Label>
                    <Input
                      type="number"
                      value={formData.totalSeats}
                      onChange={e => setFormData({ ...formData, totalSeats: Number(e.target.value) })}
                      placeholder="Leave empty for venue default"
                    />
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsCreateOpen(false)}>
                  Cancel
                </Button>
                <Button className="bg-accent hover:bg-accent/90" onClick={handleCreateEvent}>
                  Create Event
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        <Card className="border-border">
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead>Event</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Venue</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Tickets</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="w-[50px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredEvents.map((event) => (
                  <TableRow key={event._id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center">
                          <Calendar className="h-5 w-5 text-muted-foreground" />
                        </div>
                        <span className="font-medium">{event.name}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="capitalize">
                        {typeLabels[event.type as keyof typeof typeLabels] || event.type}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5 text-muted-foreground">
                        <MapPin className="h-3.5 w-3.5" />
                        {event.venue?.name || "Unknown Venue"}
                      </div>
                    </TableCell>
                    <TableCell>{format(new Date(event.date), 'MMM d, yyyy')}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5">
                        <Users className="h-3.5 w-3.5 text-muted-foreground" />
                        <span>
                          {((event.totalSeats - event.availableSeats) || 0).toLocaleString()} / {event.totalSeats.toLocaleString()}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className={statusColors[event.status as keyof typeof statusColors]} variant="outline">
                        {event.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem>
                            <Eye className="h-4 w-4 mr-2" />
                            View Details
                          </DropdownMenuItem>
                          <DropdownMenuItem className="text-destructive" onClick={() => handleDelete(event._id)}>
                            <Trash2 className="h-4 w-4 mr-2" />
                            Delete Event
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
