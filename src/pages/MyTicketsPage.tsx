import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";
import { MainLayout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { TicketStatusBadge } from "@/components/StatusBadge";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { useAuth } from "@/contexts/AuthContext";
import { Ticket, TicketStatus, Seat, PriceTier, SeatStatus } from "@/types";
import {
  Calendar,
  MapPin,
  Ticket as TicketIcon,
  QrCode,
  ArrowRight,
  Download,
  Share2,
  Clock
} from "lucide-react";

function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatTime(dateString: string): string {
  return new Date(dateString).toLocaleTimeString("en-US", {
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

// Simple QR code generator using SVG
function QRCodeSVG({ value, size = 200 }: { value: string; size?: number }) {
  // Generate a deterministic pattern from the value
  const hash = value.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const gridSize = 21;
  const cellSize = size / gridSize;

  const cells: boolean[][] = [];
  for (let i = 0; i < gridSize; i++) {
    cells[i] = [];
    for (let j = 0; j < gridSize; j++) {
      // Position patterns (corners)
      const isPositionPattern =
        (i < 7 && j < 7) || // Top-left
        (i < 7 && j >= gridSize - 7) || // Top-right
        (i >= gridSize - 7 && j < 7); // Bottom-left

      if (isPositionPattern) {
        const localI = i < 7 ? i : i - (gridSize - 7);
        const localJ = j < 7 ? j : j - (gridSize - 7);
        cells[i][j] =
          localI === 0 || localI === 6 || localJ === 0 || localJ === 6 ||
          (localI >= 2 && localI <= 4 && localJ >= 2 && localJ <= 4);
      } else {
        cells[i][j] = ((hash + i * 31 + j * 17) % 5) < 2;
      }
    }
  }

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <rect width={size} height={size} fill="white" />
      {cells.map((row, i) =>
        row.map((cell, j) =>
          cell ? (
            <rect
              key={`${i}-${j}`}
              x={j * cellSize}
              y={i * cellSize}
              width={cellSize}
              height={cellSize}
              fill="black"
            />
          ) : null
        )
      )}
    </svg>
  );
}

// Helper types for grouping
interface GroupedTicket extends Ticket {
  _id?: string;
}

export default function MyTicketsPage() {
  const { user, isAuthenticated } = useAuth();
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);

  const convexTickets = useQuery(api.tickets.getUserTickets,
    user ? { userId: user.id as Id<"users"> } : "skip"
  );

  const loading = convexTickets === undefined;

  // Group tickets by orderId or eventId
  const tickets: GroupedTicket[] = convexTickets ? Object.values(convexTickets.reduce((acc, t) => {
    const key = t.orderId || t.eventId;

    if (!acc[key]) {
      acc[key] = {
        id: t._id,
        eventId: t.eventId,
        event: {
          ...t.event!,
          id: t.event!._id,
          createdAt: new Date(t.event!._creationTime).toISOString(),
          updatedAt: new Date(t.event!._creationTime).toISOString(),
          priceRange: { min: 0, max: 0 }, // Placeholder
        },
        userId: t.userId,
        seats: [],
        status: t.status as TicketStatus,
        bookingId: t.orderId || "N/A",
        totalPrice: 0,
        purchasedAt: new Date(t.purchasedAt).toISOString(),
        qrCode: t.qrCode,
      } as unknown as GroupedTicket; // Type assertion to bypass strict type check for now
    }

    // Add seat
    if (t.seat) {
      acc[key].seats.push({
        id: t.seat._id,
        row: t.seat.row,
        number: t.seat.number,
        sectionId: t.seat.section,
        status: t.seat.status as SeatStatus,
        priceTier: {
          id: "default",
          name: "Standard",
          price: t.seat.price,
          color: "gray"
        } as PriceTier,
      });
      acc[key].totalPrice += t.seat.price;
    }

    return acc;
  }, {} as Record<string, GroupedTicket>)) : [];

  if (!isAuthenticated) {
    return (
      <MainLayout>
        <div className="container py-16 text-center">
          <div className="max-w-md mx-auto">
            <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-6">
              <TicketIcon className="h-8 w-8 text-muted-foreground" />
            </div>
            <h2 className="mb-4">Sign in to view your tickets</h2>
            <p className="text-muted-foreground mb-8">
              Access your purchased tickets, view event details, and download your QR codes.
            </p>
            <div className="flex gap-4 justify-center">
              <Button variant="outline" asChild>
                <Link to="/login">Sign In</Link>
              </Button>
            </div>
          </div>
        </div>
      </MainLayout>
    );
  }

  if (loading) {
    return (
      <MainLayout>
        <div className="container py-16 flex items-center justify-center">
          <LoadingSpinner size="xl" />
        </div>
      </MainLayout>
    );
  }

  const upcomingTickets = tickets.filter(t =>
    t.status !== TicketStatus.CANCELLED &&
    new Date(t.event.date) >= new Date()
  );
  const pastTickets = tickets.filter(t =>
    new Date(t.event.date) < new Date()
  );

  return (
    <MainLayout>
      <div className="container py-8">
        <div className="mb-8">
          <h1 className="mb-2">My Tickets</h1>
          <p className="text-muted-foreground text-lg">
            Manage your event tickets and bookings
          </p>
        </div>

        {tickets.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-6">
              <TicketIcon className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="mb-2">No tickets yet</h3>
            <p className="text-muted-foreground mb-8">
              When you purchase tickets, they'll appear here.
            </p>
            <Button variant="accent" asChild>
              <Link to="/events">Browse Events</Link>
            </Button>
          </div>
        ) : (
          <div className="space-y-12">
            {/* Upcoming Tickets */}
            {upcomingTickets.length > 0 && (
              <section>
                <h2 className="text-xl font-semibold mb-4">Upcoming Events</h2>
                <div className="space-y-4">
                  {upcomingTickets.map((ticket) => (
                    <TicketCard
                      key={ticket.id}
                      ticket={ticket}
                      onViewQR={() => setSelectedTicket(ticket)}
                    />
                  ))}
                </div>
              </section>
            )}

            {/* Past Tickets */}
            {pastTickets.length > 0 && (
              <section>
                <h2 className="text-xl font-semibold mb-4 text-muted-foreground">Past Events</h2>
                <div className="space-y-4 opacity-75">
                  {pastTickets.map((ticket) => (
                    <TicketCard key={ticket.id} ticket={ticket} isPast />
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </div>

      {/* QR Code Modal */}
      <Dialog open={!!selectedTicket} onOpenChange={() => setSelectedTicket(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Your Ticket</DialogTitle>
          </DialogHeader>
          {selectedTicket && (
            <div className="flex flex-col items-center">
              {/* Event Info */}
              <div className="w-full text-center mb-6">
                <h3 className="font-display font-semibold text-lg mb-1">
                  {selectedTicket.event.name}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {formatDate(selectedTicket.event.date)} at {formatTime(selectedTicket.event.date)}
                </p>
              </div>

              {/* QR Code */}
              <div className="bg-white p-4 rounded-xl shadow-lg mb-6">
                <QRCodeSVG
                  value={selectedTicket.qrCode || `TICKET-${selectedTicket.id}`}
                  size={200}
                />
              </div>

              {/* Ticket Details */}
              <div className="w-full space-y-3 p-4 bg-muted/50 rounded-lg mb-4">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Booking ID</span>
                  <span className="font-mono font-medium">{selectedTicket.bookingId}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Seats</span>
                  <span className="font-medium">
                    {selectedTicket.seats.map(s => `${s.row}${s.number}`).join(", ")}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Section</span>
                  <Badge variant="outline">{selectedTicket.seats[0]?.priceTier.name}</Badge>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-3 w-full">
                <Button variant="outline" className="flex-1">
                  <Download className="h-4 w-4 mr-2" />
                  Save
                </Button>
                <Button variant="outline" className="flex-1">
                  <Share2 className="h-4 w-4 mr-2" />
                  Share
                </Button>
              </div>

              <p className="text-xs text-muted-foreground text-center mt-4">
                Present this QR code at the venue entrance
              </p>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </MainLayout>
  );
}

interface TicketCardProps {
  ticket: Ticket;
  isPast?: boolean;
  onViewQR?: () => void;
}

function TicketCard({ ticket, isPast = false, onViewQR }: TicketCardProps) {
  const daysUntil = Math.ceil((new Date(ticket.event.date).getTime() - Date.now()) / (1000 * 60 * 60 * 24));

  return (
    <Card className={isPast ? "opacity-60" : ""}>
      <CardContent className="p-0">
        <div className="flex flex-col md:flex-row">
          {/* Event Image */}
          <div className="md:w-48 h-32 md:h-auto relative">
            <img
              src={ticket.event.imageUrl}
              alt={ticket.event.name}
              className="w-full h-full object-cover rounded-t-lg md:rounded-l-lg md:rounded-t-none"
            />
            {!isPast && daysUntil <= 7 && daysUntil > 0 && (
              <div className="absolute top-2 left-2">
                <Badge className="bg-accent text-accent-foreground">
                  <Clock className="h-3 w-3 mr-1" />
                  {daysUntil} day{daysUntil !== 1 ? 's' : ''} away
                </Badge>
              </div>
            )}
          </div>

          {/* Ticket Details */}
          <div className="flex-1 p-6">
            <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <TicketStatusBadge status={ticket.status} />
                  <span className="text-xs text-muted-foreground font-mono">
                    #{ticket.bookingId}
                  </span>
                </div>
                <h3 className="font-display font-semibold text-lg">{ticket.event.name}</h3>
              </div>
              {ticket.qrCode && !isPast && onViewQR && (
                <Button variant="accent" size="sm" onClick={onViewQR}>
                  <QrCode className="h-4 w-4 mr-1.5" />
                  View Ticket
                </Button>
              )}
            </div>

            <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground mb-4">
              <span className="flex items-center gap-1.5">
                <Calendar className="h-4 w-4" />
                {formatDate(ticket.event.date)} at {formatTime(ticket.event.date)}
              </span>
              <span className="flex items-center gap-1.5">
                <MapPin className="h-4 w-4" />
                {ticket.event.venue.name}, {ticket.event.venue.city}
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-border">
              <div className="flex items-center gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">
                    {ticket.seats.length} ticket{ticket.seats.length !== 1 ? "s" : ""}
                  </p>
                  <p className="font-semibold">{formatPrice(ticket.totalPrice)}</p>
                </div>
                <div className="flex gap-1">
                  {ticket.seats.slice(0, 3).map((seat, i) => (
                    <Badge key={i} variant="secondary" className="text-xs">
                      {seat.row}{seat.number}
                    </Badge>
                  ))}
                  {ticket.seats.length > 3 && (
                    <Badge variant="secondary" className="text-xs">
                      +{ticket.seats.length - 3}
                    </Badge>
                  )}
                </div>
              </div>
              {!isPast && (
                <Button variant="ghost" size="sm" asChild>
                  <Link to={`/events/${ticket.eventId}`}>
                    View Event
                    <ArrowRight className="h-4 w-4 ml-1" />
                  </Link>
                </Button>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
