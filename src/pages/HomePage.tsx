import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { MainLayout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EventCard } from "@/components/EventCard";
import { EventCardSkeletonGrid } from "@/components/EventCardSkeleton";
import { EventType } from "@/types";
import { ArrowRight, Calendar, MapPin, Music, Trophy, Film } from "lucide-react";

const eventTypeFilters = [
  { type: null, label: "All Events", icon: Calendar },
  { type: EventType.CONCERT, label: "Concerts", icon: Music },
  { type: EventType.SPORTS_EVENT, label: "Sports", icon: Trophy },
  { type: EventType.MOVIE, label: "Movies", icon: Film },
];

export default function HomePage() {
  const [activeFilter, setActiveFilter] = useState<EventType | null>(null);

  const events = useQuery(api.events.getAll, activeFilter ? { type: activeFilter } : {});
  const featuredEvents = useQuery(api.events.getFeatured);

  const loading = events === undefined || featuredEvents === undefined;
  const heroEvent = featuredEvents?.[0];

  return (
    <MainLayout>
      {/* Hero Section */}
      {heroEvent && (
        <section className="relative h-[70vh] min-h-[500px] max-h-[700px] overflow-hidden">
          <div className="absolute inset-0">
            <img
              src={heroEvent.bannerUrl || heroEvent.imageUrl}
              alt={heroEvent.name}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-foreground/60" />
          </div>

          <div className="relative container h-full flex flex-col justify-end pb-16">
            <Badge variant="upcoming" className="w-fit mb-4">Featured Event</Badge>
            <h1 className="text-background max-w-3xl mb-4">{heroEvent.name}</h1>
            <p className="text-background/80 text-lg max-w-2xl mb-6 line-clamp-2">
              {heroEvent.description}
            </p>
            <div className="flex flex-wrap items-center gap-4 text-background/70 text-sm mb-8">
              <span className="flex items-center gap-1.5">
                <Calendar className="h-4 w-4" />
                {new Date(heroEvent.date).toLocaleDateString("en-US", {
                  weekday: "long",
                  month: "long",
                  day: "numeric",
                  year: "numeric",
                })}
              </span>
              <span className="flex items-center gap-1.5">
                <MapPin className="h-4 w-4" />
                {heroEvent.venue.name}, {heroEvent.venue.city}
              </span>
            </div>
            <div className="flex gap-4">
              <Button variant="accent" size="lg" asChild>
                <Link to={`/events/${heroEvent._id}`}>
                  Get Tickets
                  <ArrowRight className="h-5 w-5" />
                </Link>
              </Button>
              <Button variant="outline" size="lg" className="bg-background/10 border-background/20 text-background hover:bg-background/20">
                Learn More
              </Button>
            </div>
          </div>
        </section>
      )}

      {/* Event Type Filters */}
      <section className="border-b border-border bg-card">
        <div className="container">
          <div className="flex overflow-x-auto scrollbar-hide py-4 gap-2">
            {eventTypeFilters.map((filter) => {
              const Icon = filter.icon;
              const isActive = activeFilter === filter.type;
              return (
                <Button
                  key={filter.label}
                  variant={isActive ? "accent" : "ghost"}
                  size="sm"
                  onClick={() => setActiveFilter(filter.type)}
                  className="flex-shrink-0"
                >
                  <Icon className="h-4 w-4 mr-1.5" />
                  {filter.label}
                </Button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Events Grid */}
      <section className="container py-12">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2>Upcoming Events</h2>
            <p className="text-muted-foreground mt-1">
              {loading ? "Loading events..." : `${events.length} events available`}
            </p>
          </div>
          <Button variant="ghost" asChild>
            <Link to="/events">
              View All
              <ArrowRight className="h-4 w-4 ml-1" />
            </Link>
          </Button>
        </div>

        {loading ? (
          <EventCardSkeletonGrid count={6} />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.map((event) => (
              <Link key={event._id} to={`/events/${event._id}`}>
                <EventCard event={event} />
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* CTA Section */}
      <section className="bg-primary text-primary-foreground">
        <div className="container py-16 text-center">
          <h2 className="text-primary-foreground mb-4">Never Miss an Event</h2>
          <p className="text-primary-foreground/70 max-w-xl mx-auto mb-8">
            Get early access to tickets, exclusive presales, and personalized event recommendations.
          </p>
          <Button variant="accent" size="lg">
            Create Free Account
          </Button>
        </div>
      </section>
    </MainLayout>
  );
}
