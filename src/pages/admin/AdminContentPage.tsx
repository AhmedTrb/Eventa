import { useState } from 'react';
import { AdminHeader } from '@/components/admin/AdminHeader';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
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
  Film,
  Music,
  Calendar,
  Link2,
} from 'lucide-react';
import { useToast } from "@/components/ui/use-toast";

const performerTypeColors = {
  musician: 'bg-accent/10 text-accent border-accent/20',
  band: 'bg-secondary/10 text-secondary border-secondary/20',
  comedian: 'bg-copper/10 text-copper border-copper/20',
  actor: 'bg-success/10 text-success border-success/20',
  athlete: 'bg-warning/10 text-warning border-warning/20',
};

export default function AdminContentPage() {
  const movies = useQuery(api.movies.getAll) || [];
  const performers = useQuery(api.performers.getAll) || [];
  const events = useQuery(api.events.getAll) || [];

  const createMovie = useMutation(api.movies.create);
  const deleteMovie = useMutation(api.movies.deleteMovie);
  const createPerformer = useMutation(api.performers.create);
  const deletePerformer = useMutation(api.performers.deletePerformer);
  const updatePerformer = useMutation(api.performers.update);
  const updateMovie = useMutation(api.movies.update);

  const { toast } = useToast();

  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('movies');
  const [isCreateMovieOpen, setIsCreateMovieOpen] = useState(false);
  const [isCreatePerformerOpen, setIsCreatePerformerOpen] = useState(false);

  // Form states
  const [newMovie, setNewMovie] = useState({ title: '', director: '', releaseDate: '', genre: '', description: '', duration: '' });
  const [newPerformer, setNewPerformer] = useState({ name: '', type: 'musician', genre: '', bio: '' });

  const getAssignedEventsCount = (id: string, type: 'movie' | 'performer') => {
    if (type === 'movie') return events.filter(e => e.movieId === id).length;
    return events.filter(e => e.performerId === id).length;
  };

  const filteredMovies = movies.filter((movie) =>
    movie.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    movie.director.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredPerformers = performers.filter((performer) =>
    performer.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleCreateMovie = async () => {
    try {
      await createMovie(newMovie);
      toast({ title: "Movie created" });
      setIsCreateMovieOpen(false);
      setNewMovie({ title: '', director: '', releaseDate: '', genre: '', description: '', duration: '' });
    } catch (error) {
      toast({ title: "Error creating movie", variant: "destructive" });
    }
  };

  const handleCreatePerformer = async () => {
    try {
      // @ts-ignore - type checks for string vs literal union
      await createPerformer(newPerformer);
      toast({ title: "Performer created" });
      setIsCreatePerformerOpen(false);
      setNewPerformer({ name: '', type: 'musician', genre: '', bio: '' });
    } catch (error) {
      toast({ title: "Error creating performer", variant: "destructive" });
    }
  };

  const handleDeleteMovie = async (id: string) => {
    if (!confirm("Are you sure?")) return;
    // @ts-ignore
    await deleteMovie({ id });
    toast({ title: "Movie deleted" });
  };

  const handleDeletePerformer = async (id: string) => {
    if (!confirm("Are you sure?")) return;
    // @ts-ignore
    await deletePerformer({ id });
    toast({ title: "Performer deleted" });
  };

  return (
    <div className="flex flex-col h-full">
      <AdminHeader title="Movies & Performers" subtitle="Manage content and assign to events" />

      <div className="flex-1 p-6 space-y-6 overflow-y-auto">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <TabsList>
              <TabsTrigger value="movies" className="flex items-center gap-2">
                <Film className="h-4 w-4" />
                Movies
              </TabsTrigger>
              <TabsTrigger value="performers" className="flex items-center gap-2">
                <Music className="h-4 w-4" />
                Performers
              </TabsTrigger>
            </TabsList>

            <div className="flex gap-3 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>

              {activeTab === 'movies' ? (
                <Dialog open={isCreateMovieOpen} onOpenChange={setIsCreateMovieOpen}>
                  <DialogTrigger asChild>
                    <Button className="bg-accent hover:bg-accent/90 text-accent-foreground">
                      <Plus className="h-4 w-4 mr-2" />
                      Add Movie
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Add New Movie</DialogTitle>
                      <DialogDescription>Enter movie details to add to the catalog.</DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                      <div className="grid gap-2">
                        <Label htmlFor="movie-title">Title</Label>
                        <Input id="movie-title" value={newMovie.title} onChange={e => setNewMovie({ ...newMovie, title: e.target.value })} placeholder="Movie title" />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="grid gap-2">
                          <Label htmlFor="director">Director</Label>
                          <Input id="director" value={newMovie.director} onChange={e => setNewMovie({ ...newMovie, director: e.target.value })} placeholder="Director name" />
                        </div>
                        <div className="grid gap-2">
                          <Label htmlFor="release-date">Release Date</Label>
                          <Input id="release-date" type="date" value={newMovie.releaseDate} onChange={e => setNewMovie({ ...newMovie, releaseDate: e.target.value })} />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="grid gap-2">
                          <Label htmlFor="genre">Genre</Label>
                          <Input id="genre" value={newMovie.genre} onChange={e => setNewMovie({ ...newMovie, genre: e.target.value })} />
                        </div>
                        <div className="grid gap-2">
                          <Label htmlFor="duration">Duration</Label>
                          <Input id="duration" value={newMovie.duration} onChange={e => setNewMovie({ ...newMovie, duration: e.target.value })} placeholder="e.g. 2h 30m" />
                        </div>
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="description">Description</Label>
                        <Textarea id="description" value={newMovie.description} onChange={e => setNewMovie({ ...newMovie, description: e.target.value })} placeholder="Movie description..." />
                      </div>
                    </div>
                    <DialogFooter>
                      <Button variant="outline" onClick={() => setIsCreateMovieOpen(false)}>Cancel</Button>
                      <Button className="bg-accent hover:bg-accent/90" onClick={handleCreateMovie}>Add Movie</Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              ) : (
                <Dialog open={isCreatePerformerOpen} onOpenChange={setIsCreatePerformerOpen}>
                  <DialogTrigger asChild>
                    <Button className="bg-accent hover:bg-accent/90 text-accent-foreground">
                      <Plus className="h-4 w-4 mr-2" />
                      Add Performer
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Add New Performer</DialogTitle>
                      <DialogDescription>Enter performer details.</DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                      <div className="grid gap-2">
                        <Label htmlFor="performer-name">Name</Label>
                        <Input id="performer-name" value={newPerformer.name} onChange={e => setNewPerformer({ ...newPerformer, name: e.target.value })} placeholder="Performer name" />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="grid gap-2">
                          <Label htmlFor="performer-type">Type</Label>
                          <select
                            className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                            value={newPerformer.type}
                            onChange={e => setNewPerformer({ ...newPerformer, type: e.target.value as any })}
                          >
                            <option value="musician">Musician</option>
                            <option value="band">Band</option>
                            <option value="comedian">Comedian</option>
                            <option value="athlete">Athlete</option>
                            <option value="actor">Actor</option>
                          </select>
                        </div>
                        <div className="grid gap-2">
                          <Label htmlFor="genre">Genre</Label>
                          <Input id="genre" value={newPerformer.genre} onChange={e => setNewPerformer({ ...newPerformer, genre: e.target.value })} placeholder="e.g., Rock, Stand-up" />
                        </div>
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="bio">Biography</Label>
                        <Textarea id="bio" value={newPerformer.bio} onChange={e => setNewPerformer({ ...newPerformer, bio: e.target.value })} placeholder="Performer biography..." />
                      </div>
                    </div>
                    <DialogFooter>
                      <Button variant="outline" onClick={() => setIsCreatePerformerOpen(false)}>Cancel</Button>
                      <Button className="bg-accent hover:bg-accent/90" onClick={handleCreatePerformer}>Add Performer</Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              )}
            </div>
          </div>

          <TabsContent value="movies" className="mt-6">
            <Card className="border-border">
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow className="hover:bg-transparent">
                      <TableHead>Title</TableHead>
                      <TableHead>Director</TableHead>
                      <TableHead>Genre</TableHead>
                      <TableHead>Duration</TableHead>
                      <TableHead>Events</TableHead>
                      <TableHead className="w-[50px]"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredMovies.map((movie) => (
                      <TableRow key={movie._id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center">
                              <Film className="h-5 w-5 text-muted-foreground" />
                            </div>
                            <div>
                              <span className="font-medium">{movie.title}</span>
                              <p className="text-xs text-muted-foreground">{movie.releaseDate}</p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>{movie.director}</TableCell>
                        <TableCell>
                          <Badge variant="outline">{movie.genre}</Badge>
                        </TableCell>
                        <TableCell>{movie.duration}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1.5">
                            <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
                            <span>{getAssignedEventsCount(movie._id, 'movie')}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-8 w-8">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem><Edit className="h-4 w-4 mr-2" />Edit</DropdownMenuItem>
                              <DropdownMenuItem className="text-destructive" onClick={() => handleDeleteMovie(movie._id)}><Trash2 className="h-4 w-4 mr-2" />Delete</DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="performers" className="mt-6">
            <Card className="border-border">
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow className="hover:bg-transparent">
                      <TableHead>Name</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Genre</TableHead>
                      <TableHead>Events</TableHead>
                      <TableHead className="w-[50px]"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredPerformers.map((performer) => (
                      <TableRow key={performer._id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center">
                              <Music className="h-5 w-5 text-muted-foreground" />
                            </div>
                            <span className="font-medium">{performer.name}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge className={
                            // @ts-ignore
                            performerTypeColors[performer.type]} variant="outline">
                            {performer.type}
                          </Badge>
                        </TableCell>
                        <TableCell>{performer.genre}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1.5">
                            <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
                            <span>{getAssignedEventsCount(performer._id, 'performer')}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-8 w-8">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem><Edit className="h-4 w-4 mr-2" />Edit</DropdownMenuItem>
                              <DropdownMenuItem className="text-destructive" onClick={() => handleDeletePerformer(performer._id)}><Trash2 className="h-4 w-4 mr-2" />Delete</DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
