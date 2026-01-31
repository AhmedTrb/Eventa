import { useState, useMemo } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useQuery, useMutation } from "convex/react";
import { MainLayout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { ProceduralSeatingMap } from "@/components/seating/ProceduralSeatingMap";
import { StadiumSeatingMap } from "@/components/seating/StadiumSeatingMap";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";
import { Seat, VenueType, PriceTier } from "@/types";
import { ArrowLeft, X, Ticket, Clock, AlertCircle } from "lucide-react";

const defaultPriceTiers: PriceTier[] = [
  { id: "vip", name: "VIP", price: 150, color: "#D97706" },
  { id: "premium", name: "Premium", price: 100, color: "#4D7C0F" },
  { id: "standard", name: "Standard", price: 50, color: "#6B7280" },
];

function formatPrice(price: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
  }).format(price);
}

export default function SeatSelectionPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  
  const event = useQuery(api.events.get, { id: id as Id<"events"> });
  const performPurchase = useMutation(api.orders.createOrder);
  
  const [selectedSeats, setSelectedSeats] = useState<Seat[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);

  const loading = event === undefined;

  const totalPrice = useMemo(
    () => selectedSeats.reduce((sum, seat) => sum + seat.priceTier.price, 0),
    [selectedSeats]
  );

  const handleSeatSelect = (seat: Seat) => {
    if (selectedSeats.length >= 10) {
      return; // Max 10 seats per order
    }
    setSelectedSeats((prev) => [...prev, seat]);
  };

  const handleSeatDeselect = (seatId: string) => {
    setSelectedSeats((prev) => prev.filter((s) => s.id !== seatId));
  };

  const handleClearAll = () => {
    setSelectedSeats([]);
  };

  const handleProceedToCheckout = async () => {
    if (selectedSeats.length === 0 || !event) return;
    
    setIsProcessing(true);
    
    // In a real app, you'd create a temporary reservation here
    
    if (event.registrationMode === "QUEUE") {
      // Store selected seats in session storage to retrieve after queue
      sessionStorage.setItem(`selectedSeats-${event._id}`, JSON.stringify(selectedSeats.map(s => s.id)));
      navigate(`/queue/${id}`);
    } else {
      try {
        const orderId = await performPurchase({ 
          eventId: event._id,
          seatIds: selectedSeats.map(s => s.id)
        });
        navigate(`/confirmation/${orderId}`);
      } catch (error) {
        console.error("Checkout failed", error);
        setIsProcessing(false);
        // Show an error message to the user
      }
    }
  };

  if (loading) {
    return (
      <MainLayout>
        <div className="h-[calc(100vh-4rem)] flex items-center justify-center">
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
          <Button variant="accent" asChild>
            <Link to="/events">Browse Events</Link>
          </Button>
        </div>
      </MainLayout>
    );
  }

  const isProceduralVenue = event.venue.type === VenueType.PROCEDURAL;
  const priceTiers =
    event.venue.priceTiers && event.venue.priceTiers.length > 0
      ? event.venue.priceTiers
      : defaultPriceTiers;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container flex items-center justify-between h-14">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" onClick={() => navigate(-1)}>
              <ArrowLeft className="h-4 w-4 mr-1" />
              Back
            </Button>
            <div className="hidden sm:block">
              <h1 className="text-sm font-semibold line-clamp-1">{event.name}</h1>
              <p className="text-xs text-muted-foreground">{event.venue.name}</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Clock className="h-4 w-4" />
            <span>Session expires in 10:00</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex flex-col lg:flex-row">
        {/* Seating Map */}
        <div className="flex-1 flex flex-col min-h-[500px] lg:min-h-0">
          {isProceduralVenue ? (
            <ProceduralSeatingMap
              rows={event.venue.rows || 15}
              columns={event.venue.columns || 20}
              eventId={event._id}
              priceTiers={priceTiers}
              selectedSeats={selectedSeats}
              onSeatSelect={handleSeatSelect}
              onSeatDeselect={handleSeatDeselect}
            />
          ) : (
            <StadiumSeatingMap
              venueName={event.venue.name}
              sections={event.venue.sections || []}
              eventId={event._id}
              selectedSeats={selectedSeats}
              onSeatSelect={handleSeatSelect}
              onSeatDeselect={handleSeatDeselect}
            />
          )}
        </div>

        {/* Selection Sidebar */}
        <div className="lg:w-80 border-t lg:border-t-0 lg:border-l border-border bg-card flex flex-col">
          <div className="p-4 border-b border-border">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold">Your Selection</h2>
              {selectedSeats.length > 0 && (
                <Button variant="ghost" size="sm" onClick={handleClearAll}>
                  Clear All
                </Button>
              )}
            </div>
          </div>

          <div className="flex-1 overflow-auto p-4">
            {selectedSeats.length === 0 ? (
              <div className="text-center py-8">
                <Ticket className="h-12 w-12 mx-auto text-muted-foreground/30 mb-4" />
                <p className="text-muted-foreground">No seats selected</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Click on available seats to select them
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {selectedSeats.map((seat) => (
                  <div
                    key={seat.id}
                    className="flex items-center justify-between p-3 bg-muted/50 rounded-lg"
                  >
                    <div>
                      <p className="font-medium text-sm">
                        {seat.sectionId ? seat.row : `Row ${seat.row}, Seat ${seat.number}`}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge variant="outline" className="text-xs">
                          {seat.priceTier.name}
                        </Badge>
                        <span className="text-xs text-muted-foreground">
                          {formatPrice(seat.priceTier.price)}
                        </span>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => handleSeatDeselect(seat.id)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Checkout Section */}
          <div className="p-4 border-t border-border bg-card">
            {selectedSeats.length >= 10 && (
              <div className="flex items-center gap-2 p-3 mb-4 bg-warning/10 text-warning rounded-lg text-sm">
                <AlertCircle className="h-4 w-4 flex-shrink-0" />
                <span>Maximum 10 seats per order</span>
              </div>
            )}

            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-sm text-muted-foreground">
                  {selectedSeats.length} seat{selectedSeats.length !== 1 ? "s" : ""}
                </p>
                <p className="text-2xl font-display font-bold">{formatPrice(totalPrice)}</p>
              </div>
            </div>

            <Button
              variant="accent"
              size="lg"
              className="w-full"
              disabled={selectedSeats.length === 0 || isProcessing}
              onClick={handleProceedToCheckout}
            >
              {isProcessing ? (
                <LoadingSpinner />
              ) : (
                event.registrationMode === "QUEUE" ? "Join Queue" : "Proceed to Checkout"
              )}
            </Button>

            {event.registrationMode === "QUEUE" && !isProcessing && (
              <p className="text-xs text-muted-foreground text-center mt-3">
                High demand event - you may be placed in a virtual queue
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
