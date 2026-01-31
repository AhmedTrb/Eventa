import { useParams, Link, useNavigate } from "react-router-dom";
import { useQuery } from "convex/react";
import { MainLayout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { EventStatusBadge, AvailabilityBadge } from "@/components/StatusBadge";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";
import { 
  Calendar, 
  Clock, 
  MapPin, 
  Users, 
  ArrowLeft, 
  Ticket as TicketIcon,
  Music,
  Trophy,
  Film,
  Share2,
  Heart
} from "lucide-react";
import { EventType } from "@/types";

const eventTypeIcons: Record<EventType, typeof Music> = {
  [EventType.CONCERT]: Music,
  [EventType.SPORTS_EVENT]: Trophy,
  [EventType.MOVIE]: Film,
};

const eventTypeLabels: Record<EventType, string> = {
  [EventType.CONCERT]: "Concert",
  [EventType.SPORTS_EVENT]: "Sports Event",
  [EventType.MOVIE]: "Movie",
};

function formatDate(date: number): string {
  return new Date(date).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function formatTime(date: number): string {
  return new Date(date).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
}

function formatPrice(price: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
  }).format(price);
}

function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hours === 0) return `${mins}min`;
  if (mins === 0) return `${hours}h`;
  return `${hours}h ${mins}min`;
}

export default function EventDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  
  const event = useQuery(api.events.get, { id: id as Id<"events"> });
  const loading = event === undefined;

  if (loading) {
    return (
      <MainLayout>
        <div className="container py-16 flex items-center justify-center">
          <LoadingSpinner size="xl" />
        </div>
      </MainLayout>
    );
  }

  if (!event) {
    return (
      <MainLayout>
        <div className="container py-16 text-center">
          <h2 className="mb-4">Event Not Found</h2>
          <p className="text-muted-foreground mb-8">The event you're looking for doesn't exist.</p>
          <Button variant="accent" asChild>
            <Link to="/events">Browse Events</Link>
          </Button>
        </div>
      </MainLayout>
    );
  }

  const TypeIcon = eventTypeIcons[event.type as EventType];
  const isSoldOut = event.availableSeats === 0;

  return (
    <MainLayout>
      {/* Banner */}
      <div className="relative h-[40vh] min-h-[300px] max-h-[450px] overflow-hidden">
        <img
          src={event.bannerUrl || event.imageUrl}
          alt={event.name}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-foreground/50" />
        
        {/* Back Button */}
        <div className="absolute top-4 left-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate(-1)}
            className="bg-background/20 text-background hover:bg-background/30 backdrop-blur-sm"
          >
            <ArrowLeft className="h-4 w-4 mr-1" />
            Back
          </Button>
        </div>

        {/* Actions */}
        <div className="absolute top-4 right-4 flex gap-2">
          <Button
            variant="ghost"
            size="icon"
            className="bg-background/20 text-background hover:bg-background/30 backdrop-blur-sm"
          >
            <Heart className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="bg-background/20 text-background hover:bg-background/30 backdrop-blur-sm"
          >
            <Share2 className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="container py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Header */}
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-4">
                <EventStatusBadge status={event.status} />
                <Badge variant="outline" className="flex items-center gap-1">
                  <TypeIcon className="h-3 w-3" />
                  {eventTypeLabels[event.type as EventType]}
                </Badge>
                <AvailabilityBadge available={event.availableSeats} total={event.totalSeats} />
              </div>
              <h1 className="mb-4">{event.name}</h1>
              <p className="text-lg text-muted-foreground">{event.description}</p>
            </div>

            {/* Event Details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Card>
                <CardContent className="flex items-center gap-4 p-4">
                  <div className="w-12 h-12 rounded-lg bg-accent/10 flex items-center justify-center">
                    <Calendar className="h-6 w-6 text-accent" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Date</p>
                    <p className="font-semibold">{formatDate(event.date)}</p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="flex items-center gap-4 p-4">
                  <div className="w-12 h-12 rounded-lg bg-accent/10 flex items-center justify-center">
                    <Clock className="h-6 w-6 text-accent" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Time</p>
                    <p className="font-semibold">{formatTime(event.date)} • {formatDuration(event.duration)}</p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="flex items-center gap-4 p-4">
                  <div className="w-12 h-12 rounded-lg bg-accent/10 flex items-center justify-center">
                    <MapPin className="h-6 w-6 text-accent" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Venue</p>
                    <p className="font-semibold">{event.venue.name}</p>
                    <p className="text-sm text-muted-foreground">{event.venue.city}</p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="flex items-center gap-4 p-4">
                  <div className="w-12 h-12 rounded-lg bg-accent/10 flex items-center justify-center">
                    <Users className="h-6 w-6 text-accent" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Capacity</p>
                    <p className="font-semibold">{event.availableSeats.toLocaleString()} / {event.totalSeats.toLocaleString()}</p>
                    <p className="text-sm text-muted-foreground">seats available</p>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Tags */}
            {event.tags && event.tags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {event.tags.map((tag) => (
                  <Badge key={tag} variant="outline">{tag}</Badge>
                ))}
              </div>
            )}
          </div>

          {/* Sidebar - Ticket CTA */}
          <div className="lg:col-span-1">
            <Card className="sticky top-24">
              <CardContent className="p-6 space-y-6">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Price range</p>
                  <p className="text-3xl font-display font-bold">
                    {formatPrice(event.priceRange.min)} – {formatPrice(event.priceRange.max)}
                  </p>
                </div>

                <div className="space-y-3">
                  {isSoldOut ? (
                    <Button disabled className="w-full" size="lg">
                      Sold Out
                    </Button>
                  ) : (
                    <Button variant="accent" className="w-full" size="lg" asChild>
                      <Link to={`/events/${event._id}/seats`}>
                        <TicketIcon className="h-5 w-5 mr-2" />
                        Select Seats
                      </Link>
                    </Button>
                  )}
                  
                  <Button variant="outline" className="w-full">
                    <Heart className="h-4 w-4 mr-2" />
                    Add to Wishlist
                  </Button>
                </div>

                {event.registrationMode === "QUEUE" && !isSoldOut && (
                  <div className="p-4 bg-accent/10 rounded-lg">
                    <p className="text-sm font-medium text-accent">High Demand Event</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      You may be placed in a virtual queue during checkout
                    </p>
                  </div>
                )}

                <div className="pt-4 border-t border-border">
                  <p className="text-xs text-muted-foreground text-center">
                    Secure checkout • Instant confirmation
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
