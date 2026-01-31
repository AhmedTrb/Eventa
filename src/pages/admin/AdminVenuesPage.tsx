import { useState } from 'react';
import { useQuery, useMutation } from 'convex/react';
import { api } from '../../../convex/_generated/api';
import { Id } from '../../../convex/_generated/dataModel';
import { AdminHeader } from '@/components/admin/AdminHeader';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Plus,
  Search,
  Building2,
  Users,
  Calendar,
  Edit,
  MapPin,
  Grid3X3,
  FileImage,
  Trash2,
} from 'lucide-react';

const typeLabels = {
  // Schema uses PROCEDURAL/SVG_BASED for strategy, but here type refers to 'theatre', etc. which is NOT in schema?
  // Wait, schema has `type: v.union(v.literal("PROCEDURAL"), v.literal("SVG_BASED"))`
  // Ah, the schema defines `type` as the seating strategy?
  // Let me re-read the schema: `type: v.union(v.literal("PROCEDURAL"), v.literal("SVG_BASED")),`
  // But the mock data had `type: 'theatre' | 'stadium' ...`.
  // AND the UI has "Venue Type" dropdown (Theatre, Stadium...).
  // So the schema is MISSING a field for "category" or I should map "Venue Type" in UI to something else?
  // ERROR: Schema mismatch.
  // Schema: `type` is PROCEDURAL/SVG.
  // UI: `type` is Theatre/Stadium.
  // I will assume for now that I should probably rename UI "Venue Type" to just be part of name or ignore it, OR update schema?
  // I'll stick to schema. `type` in schema = seating strategy.
  // So "Venue Type" in UI is purely visual or I should store it?
  // Schema doesn't have a "category" field.
  // I will just use `name` to include type (e.g. "Grand Arena (Concert Hall)") or just drop the UI "Venue Type" functionality for now and map it to `type` (seating strategy).
  // NO, looking at `venues.ts` schema again:
  // `type: v.union(v.literal("PROCEDURAL"), v.literal("SVG_BASED")),`
  // So I cannot store 'theatre'.
  // I will omit "Venue Type" selection from saving to backend or save it in `city` or similar? No that's hacky.
  // I'll update the form to selecting Seating Type (Procedural/SVG) which maps to `type`.
  // And maybe I'll add "category" to schema later if needed. For now I'll ignore the visual "Venue Type" or mock it.
};

// Map UI types to colors for display (if we had them)
const typeColors = {
  PROCEDURAL: 'bg-accent/10 text-accent border-accent/20',
  SVG_BASED: 'bg-secondary/10 text-secondary border-secondary/20',
};

export default function AdminVenuesPage() {
  const { toast } = useToast();
  const venues = useQuery(api.venues.getAll);
  const events = useQuery(api.events.getAll, {}); // To count active events
  const createVenue = useMutation(api.venues.createVenue);
  const deleteVenue = useMutation(api.venues.deleteVenue);

  const [searchQuery, setSearchQuery] = useState('');
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    name: "",
    address: "",
    city: "",
    type: "PROCEDURAL" as "PROCEDURAL" | "SVG_BASED",
    capacity: 0,
    rows: 10,
    columns: 15,
    svgMapUrl: "",
  });

  const handleCreateVenue = async () => {
    try {
      const calculatedCapacity = formData.type === "PROCEDURAL"
        ? formData.rows * formData.columns
        : formData.capacity;

      await createVenue({
        name: formData.name,
        address: formData.address,
        city: formData.city,
        type: formData.type,
        capacity: calculatedCapacity,
        rows: formData.type === "PROCEDURAL" ? formData.rows : undefined,
        columns: formData.type === "PROCEDURAL" ? formData.columns : undefined,
        svgMapUrl: formData.type === "SVG_BASED" ? formData.svgMapUrl : undefined,
      });

      setIsCreateOpen(false);
      toast({ title: "Success", description: "Venue created successfully" });
    } catch (error) {
      console.error(error);
      toast({ title: "Error", description: "Failed to create venue", variant: "destructive" });
    }
  };

  const handleDelete = async (id: Id<"venues">) => {
    if (!confirm("Are you sure you want to delete this venue?")) return;
    try {
      await deleteVenue({ id });
      toast({ title: "Success", description: "Venue deleted" });
    } catch (error) {
      toast({ title: "Error", description: "Failed to delete venue", variant: "destructive" });
    }
  };

  const filteredVenues = venues?.filter((venue) =>
    venue.name.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  const getActiveEventsCount = (venueId: string) => {
    return events?.filter(e => e.venueId === venueId && (e.status === "UPCOMING" || e.status === "ONGOING")).length || 0;
  };

  if (!venues) return <div>Loading...</div>;

  return (
    <div className="flex flex-col h-full">
      <AdminHeader title="Venue Management" subtitle="Configure venues and seating layouts" />

      <div className="flex-1 p-6 space-y-6 overflow-y-auto">
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search venues..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>

          <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            <DialogTrigger asChild>
              <Button className="bg-accent hover:bg-accent/90 text-accent-foreground">
                <Plus className="h-4 w-4 mr-2" />
                Add Venue
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Create New Venue</DialogTitle>
                <DialogDescription>
                  Configure venue details and seating layout.
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-6 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label>Venue Name</Label>
                    <Input
                      value={formData.name}
                      onChange={e => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Enter venue name"
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label>City</Label>
                    <Input
                      value={formData.city}
                      onChange={e => setFormData({ ...formData, city: e.target.value })}
                      placeholder="City"
                    />
                  </div>
                </div>
                <div className="grid gap-2">
                  <Label>Address</Label>
                  <Input
                    value={formData.address}
                    onChange={e => setFormData({ ...formData, address: e.target.value })}
                    placeholder="Full Address"
                  />
                </div>

                {/* Seating Strategy */}
                <div className="space-y-4">
                  <Label>Seating Strategy</Label>
                  <Tabs
                    value={formData.type}
                    onValueChange={(v) => setFormData({ ...formData, type: v as any })}
                  >
                    <TabsList className="grid w-full grid-cols-2">
                      <TabsTrigger value="PROCEDURAL" className="flex items-center gap-2">
                        <Grid3X3 className="h-4 w-4" />
                        Procedural Grid
                      </TabsTrigger>
                      <TabsTrigger value="SVG_BASED" className="flex items-center gap-2">
                        <FileImage className="h-4 w-4" />
                        SVG Map Upload
                      </TabsTrigger>
                    </TabsList>

                    <TabsContent value="PROCEDURAL" className="space-y-4 mt-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="grid gap-2">
                          <Label>Number of Rows</Label>
                          <Input
                            type="number"
                            value={formData.rows}
                            onChange={(e) => setFormData({ ...formData, rows: Number(e.target.value) })}
                            min={1}
                            max={50}
                          />
                        </div>
                        <div className="grid gap-2">
                          <Label>Seats per Row</Label>
                          <Input
                            type="number"
                            value={formData.columns}
                            onChange={(e) => setFormData({ ...formData, columns: Number(e.target.value) })}
                            min={1}
                            max={50}
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label>Computed Capacity</Label>
                        <div className="p-3 bg-muted rounded-md text-sm">
                          {formData.rows * formData.columns} seats
                        </div>
                      </div>
                    </TabsContent>

                    <TabsContent value="SVG_BASED" className="space-y-4 mt-4">
                      <div className="grid gap-2">
                        <Label>Capacity</Label>
                        <Input
                          type="number"
                          value={formData.capacity}
                          onChange={(e) => setFormData({ ...formData, capacity: Number(e.target.value) })}
                        />
                      </div>
                      <div className="grid gap-2">
                        <Label>SVG Map URL (Optional)</Label>
                        <Input
                          value={formData.svgMapUrl}
                          onChange={(e) => setFormData({ ...formData, svgMapUrl: e.target.value })}
                          placeholder="https://..."
                        />
                      </div>
                    </TabsContent>
                  </Tabs>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsCreateOpen(false)}>
                  Cancel
                </Button>
                <Button className="bg-accent hover:bg-accent/90" onClick={handleCreateVenue}>
                  Create Venue
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredVenues.map((venue) => (
            <Card key={venue._id} className="border-border hover:border-accent/30 transition-colors">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-12 rounded-lg bg-muted flex items-center justify-center">
                      <Building2 className="h-6 w-6 text-muted-foreground" />
                    </div>
                    <div>
                      <CardTitle className="text-lg">{venue.name}</CardTitle>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge className={typeColors[venue.type]} variant="outline">
                          {venue.type === "PROCEDURAL" ? "Procedural" : "SVG Map"}
                        </Badge>
                        <span className="text-xs text-muted-foreground">{venue.city}</span>
                      </div>
                    </div>
                  </div>
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => handleDelete(venue._id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Users className="h-4 w-4" />
                    <span>{venue.capacity.toLocaleString()} seats</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Calendar className="h-4 w-4" />
                    <span>{getActiveEventsCount(venue._id)} active events</span>
                  </div>
                </div>

                <div className="pt-3 border-t border-border">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-sm">
                      {venue.type === 'PROCEDURAL' ? (
                        <>
                          <Grid3X3 className="h-4 w-4 text-muted-foreground" />
                          <span className="text-muted-foreground">
                            {venue.rows} × {venue.columns} grid
                          </span>
                        </>
                      ) : (
                        <>
                          <FileImage className="h-4 w-4 text-muted-foreground" />
                          <span className="text-muted-foreground">SVG seating map</span>
                        </>
                      )}
                    </div>
                    <Button variant="outline" size="sm">
                      <MapPin className="h-3.5 w-3.5 mr-1.5" />
                      View Map
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
