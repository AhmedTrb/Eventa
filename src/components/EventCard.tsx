import { Link } from "react-router-dom";
import { Calendar, MapPin, Clock } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Doc } from "../../convex/_generated/dataModel";
import { cn } from "@/lib/utils";

interface EventCardProps {
  event: Doc<"events"> & {
    venue: Doc<"venues">;
    priceRange: { min: number; max: number };
  };
  className?: string;
}

const eventTypeLabels: Record<Doc<"events">["type"], string> = {
  CONCERT: "Concert",
  MOVIE: "Movie",
  SPORTS_EVENT: "Sports",
};

const statusVariants: Record<Doc<"events">["status"], "upcoming" | "ongoing" | "completed" | "cancelled"> = {
  UPCOMING: "upcoming",
  ONGOING: "ongoing",
  COMPLETED: "completed",
  CANCELLED: "cancelled",
};

function formatDate(date: number): string {
  return new Date(date).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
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

export function EventCard({ event, className }: EventCardProps) {
  const availabilityPercentage = (event.availableSeats / event.totalSeats) * 100;
  const isSellingFast = availabilityPercentage < 20 && availabilityPercentage > 0;
  const isSoldOut = event.availableSeats === 0;

  return (
    <Link to={`/events/${event._id}`}>
      <Card
        className={cn(
          "group relative overflow-hidden cursor-pointer transition-all duration-300",
          "hover:shadow-xl hover:shadow-foreground/5 hover:-translate-y-1",
          "border-transparent bg-card",
          className
        )}
      >
        {/* Image Container */}
        <div className="relative aspect-[16/10] overflow-hidden">
          <img
            src={event.imageUrl}
            alt={event.name}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />

          {/* Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-foreground/90 via-foreground/30 to-transparent" />

          {/* Top Badges */}
          <div className="absolute top-3 left-3 flex gap-2">
            <Badge variant={statusVariants[event.status]}>
              {event.status}
            </Badge>
            {isSellingFast && !isSoldOut && (
              <Badge variant="sellingfast">Selling Fast</Badge>
            )}
            {isSoldOut && (
              <Badge variant="soldout">Sold Out</Badge>
            )}
          </div>

          {/* Event Type Badge */}
          <div className="absolute top-3 right-3">
            <Badge variant="outline" className="bg-background/80 backdrop-blur-sm border-0">
              {eventTypeLabels[event.type]}
            </Badge>
          </div>

          {/* Bottom Content on Image */}
          <div className="absolute bottom-0 left-0 right-0 p-4">
            <h3 className="font-display text-xl font-bold text-background line-clamp-2 mb-1">
              {event.name}
            </h3>
            <p className="text-background/80 text-sm line-clamp-1">
              {event.venue.name}
            </p>
          </div>
        </div>

        {/* Card Footer */}
        <div className="p-4 space-y-3">
          {/* Date, Time, Location */}
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5" />
              {formatDate(event.date)}
            </span>
            <span className="flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5" />
              {formatTime(event.date)}
            </span>
            <span className="flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5" />
              {event.venue.city}
            </span>
          </div>

          {/* Price Range & Availability */}
          <div className="flex items-center justify-between pt-2 border-t border-border">
            <div>
              <span className="text-xs text-muted-foreground">From</span>
              <p className="font-display font-bold text-foreground">
                {formatPrice(event.priceRange.min)}
              </p>
            </div>

            {!isSoldOut && (
              <div className="text-right">
                <span className="text-xs text-muted-foreground">Available</span>
                <p className={cn(
                  "font-semibold",
                  isSellingFast ? "text-accent" : "text-secondary"
                )}>
                  {event.availableSeats} seats
                </p>
              </div>
            )}
          </div>
        </div>
      </Card>
    </Link>
  );
}
