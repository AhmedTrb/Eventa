import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { MainLayout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EventCard } from "@/components/EventCard";
import { EventCardSkeletonGrid } from "@/components/EventCardSkeleton";
import { EventType } from "@/types";
import { Search, SlidersHorizontal, Music, Trophy, Film, Calendar } from "lucide-react";

const eventTypeFilters = [
  { type: null, label: "All", icon: Calendar },
  { type: EventType.CONCERT, label: "Concerts", icon: Music },
  { type: EventType.SPORTS_EVENT, label: "Sports", icon: Trophy },
  { type: EventType.MOVIE, label: "Movies", icon: Film },
];

export default function EventsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState("");

  const typeFilter = searchParams.get("type") as EventType | null;

  const events = useQuery(api.events.getAll, {
    type: typeFilter || undefined,
  });
  const loading = events === undefined;

  const filteredEvents = events?.filter((event) =>
    event.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    event.venue.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    event.venue.city.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleTypeFilter = (type: EventType | null) => {
    if (type) {
      setSearchParams({ type });
    } else {
      setSearchParams({});
    }
  };

  return (
    <MainLayout>
      <div className="container py-8">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="mb-2">Browse Events</h1>
          <p className="text-muted-foreground text-lg">
            Discover concerts, sports, movies, and more
          </p>
        </div>

        {/* Filters Bar */}
        <div className="flex flex-col md:flex-row gap-4 mb-8">
          {/* Search */}
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search events, venues, cities..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>

          {/* Type Filters */}
          <div className="flex gap-2 overflow-x-auto scrollbar-hide">
            {eventTypeFilters.map((filter) => {
              const Icon = filter.icon;
              const isActive = typeFilter === filter.type;
              return (
                <Button
                  key={filter.label}
                  variant={isActive ? "accent" : "outline"}
                  size="sm"
                  onClick={() => handleTypeFilter(filter.type)}
                  className="flex-shrink-0"
                >
                  <Icon className="h-4 w-4 mr-1.5" />
                  {filter.label}
                </Button>
              );
            })}
          </div>
        </div>

        {/* Results Count */}
        <div className="mb-6">
          <p className="text-sm text-muted-foreground">
            {loading
              ? "Loading events..."
              : `Showing ${filteredEvents?.length} event${filteredEvents?.length !== 1 ? "s" : ""}`}
          </p>
        </div>

        {/* Events Grid */}
        {loading ? (
          <EventCardSkeletonGrid count={6} />
        ) : filteredEvents?.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-muted-foreground text-lg mb-4">No events found</p>
            <Button variant="outline" onClick={() => { setSearchQuery(""); handleTypeFilter(null); }}>
              Clear Filters
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredEvents?.map((event) => (
              <EventCard key={event._id} event={event} />
            ))}
          </div>
        )}
      </div>
    </MainLayout>
  );
}
