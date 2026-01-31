import { useState, useEffect, useMemo } from "react";
import { useParams, useSearchParams, useNavigate, Link } from "react-router-dom";
import { MainLayout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { useAuth } from "@/contexts/AuthContext";
import { useNotifications } from "@/contexts/NotificationContext";
import { Event } from "@/types";
import { api } from "@/data/mockData";
import { 
  ArrowLeft, 
  Calendar, 
  MapPin, 
  CreditCard, 
  Lock, 
  Check,
  Ticket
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
    minimumFractionDigits: 2,
  }).format(price);
}

type CheckoutStep = "details" | "payment" | "confirmation";

export default function CheckoutPage() {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, isAuthenticated, loginAsDemo } = useAuth();
  const { addNotification } = useNotifications();
  
  const [event, setEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);
  const [step, setStep] = useState<CheckoutStep>("details");
  const [isProcessing, setIsProcessing] = useState(false);
  
  // Form state
  const [email, setEmail] = useState(user?.email || "");
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvc, setCvc] = useState("");
  
  const seatIds = searchParams.get("seats")?.split(",") || [];

  useEffect(() => {
    async function fetchEvent() {
      if (!id) return;
      setLoading(true);
      const eventData = await api.getEvent(id);
      setEvent(eventData);
      setLoading(false);
    }
    fetchEvent();
  }, [id]);

  useEffect(() => {
    if (user?.email) {
      setEmail(user.email);
    }
  }, [user]);

  // Parse seat info from IDs (simplified - in real app would fetch from API)
  const seats = useMemo(() => {
    return seatIds.map((seatId) => {
      const parts = seatId.split("-");
      const seatInfo = parts[parts.length - 1];
      const row = seatInfo.match(/[A-Z]+/)?.[0] || "A";
      const number = parseInt(seatInfo.match(/\d+/)?.[0] || "1");
      return {
        id: seatId,
        row,
        number,
        price: 100, // Simplified pricing
      };
    });
  }, [seatIds]);

  const subtotal = seats.length * 100;
  const serviceFee = subtotal * 0.1;
  const total = subtotal + serviceFee;

  const handleContinueToPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setStep("payment");
  };

  const handleCompletePurchase = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cardNumber || !expiry || !cvc) return;
    
    setIsProcessing(true);
    
    // Simulate payment processing
    await new Promise((resolve) => setTimeout(resolve, 2000));
    
    // Add success notification
    addNotification({
      type: "BOOKING_CONFIRMED",
      title: "Booking Confirmed!",
      message: `Your tickets for ${event?.name} have been confirmed. Check your email for details.`,
    });
    
    setStep("confirmation");
    setIsProcessing(false);
  };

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
          <Button variant="accent" asChild>
            <Link to="/events">Browse Events</Link>
          </Button>
        </div>
      </MainLayout>
    );
  }

  if (step === "confirmation") {
    return (
      <MainLayout>
        <div className="container py-16">
          <div className="max-w-lg mx-auto text-center">
            <div className="w-20 h-20 rounded-full bg-success/10 flex items-center justify-center mx-auto mb-6">
              <Check className="h-10 w-10 text-success" />
            </div>
            <h1 className="text-2xl font-display font-bold mb-2">Purchase Complete!</h1>
            <p className="text-muted-foreground mb-8">
              Your tickets have been confirmed. Check your email for the confirmation.
            </p>

            <Card className="text-left mb-8">
              <CardContent className="p-6">
                <div className="flex gap-4 mb-4">
                  <img
                    src={event.imageUrl}
                    alt={event.name}
                    className="w-24 h-16 object-cover rounded-lg"
                  />
                  <div>
                    <h3 className="font-semibold">{event.name}</h3>
                    <p className="text-sm text-muted-foreground">
                      {formatDate(event.date)} at {formatTime(event.date)}
                    </p>
                  </div>
                </div>

                <div className="border-t border-border pt-4 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Seats</span>
                    <span>{seats.map((s) => `${s.row}${s.number}`).join(", ")}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Order #</span>
                    <span>EVT-{Date.now().toString().slice(-8)}</span>
                  </div>
                  <div className="flex justify-between font-semibold">
                    <span>Total Paid</span>
                    <span>{formatPrice(total)}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="flex gap-4 justify-center">
              <Button variant="accent" asChild>
                <Link to="/my-tickets">
                  <Ticket className="h-4 w-4 mr-2" />
                  View My Tickets
                </Link>
              </Button>
              <Button variant="outline" asChild>
                <Link to="/events">Browse More Events</Link>
              </Button>
            </div>
          </div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="container py-8">
        <Button
          variant="ghost"
          size="sm"
          className="mb-6"
          onClick={() => navigate(-1)}
        >
          <ArrowLeft className="h-4 w-4 mr-1" />
          Back to Seat Selection
        </Button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Form */}
          <div className="lg:col-span-2">
            {/* Progress Steps */}
            <div className="flex items-center gap-4 mb-8">
              <div className={`flex items-center gap-2 ${step === "details" ? "text-accent" : "text-muted-foreground"}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                  step === "details" ? "bg-accent text-accent-foreground" : "bg-muted"
                }`}>
                  1
                </div>
                <span className="text-sm font-medium">Details</span>
              </div>
              <div className="flex-1 h-px bg-border" />
              <div className={`flex items-center gap-2 ${step === "payment" ? "text-accent" : "text-muted-foreground"}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                  step === "payment" ? "bg-accent text-accent-foreground" : "bg-muted"
                }`}>
                  2
                </div>
                <span className="text-sm font-medium">Payment</span>
              </div>
            </div>

            {step === "details" && (
              <Card>
                <CardHeader>
                  <CardTitle>Contact Details</CardTitle>
                </CardHeader>
                <CardContent>
                  {!isAuthenticated && (
                    <div className="p-4 bg-accent/10 rounded-lg mb-6">
                      <p className="text-sm mb-3">Already have an account?</p>
                      <Button variant="outline" size="sm" onClick={loginAsDemo}>
                        Sign In for Faster Checkout
                      </Button>
                    </div>
                  )}

                  <form onSubmit={handleContinueToPayment} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="email">Email Address</Label>
                      <Input
                        id="email"
                        type="email"
                        placeholder="your@email.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                      />
                      <p className="text-xs text-muted-foreground">
                        Your tickets will be sent to this email
                      </p>
                    </div>

                    <Button type="submit" variant="accent" className="w-full">
                      Continue to Payment
                    </Button>
                  </form>
                </CardContent>
              </Card>
            )}

            {step === "payment" && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CreditCard className="h-5 w-5" />
                    Payment Information
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleCompletePurchase} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="cardNumber">Card Number</Label>
                      <Input
                        id="cardNumber"
                        placeholder="4242 4242 4242 4242"
                        value={cardNumber}
                        onChange={(e) => setCardNumber(e.target.value)}
                        required
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="expiry">Expiry Date</Label>
                        <Input
                          id="expiry"
                          placeholder="MM/YY"
                          value={expiry}
                          onChange={(e) => setExpiry(e.target.value)}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="cvc">CVC</Label>
                        <Input
                          id="cvc"
                          placeholder="123"
                          value={cvc}
                          onChange={(e) => setCvc(e.target.value)}
                          required
                        />
                      </div>
                    </div>

                    <div className="flex items-center gap-2 p-3 bg-muted/50 rounded-lg text-sm text-muted-foreground">
                      <Lock className="h-4 w-4" />
                      <span>Your payment is secured with 256-bit encryption</span>
                    </div>

                    <div className="flex gap-4">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setStep("details")}
                      >
                        Back
                      </Button>
                      <Button
                        type="submit"
                        variant="accent"
                        className="flex-1"
                        isLoading={isProcessing}
                      >
                        Pay {formatPrice(total)}
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Order Summary Sidebar */}
          <div>
            <Card className="sticky top-24">
              <CardHeader>
                <CardTitle className="text-base">Order Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Event Info */}
                <div className="flex gap-4">
                  <img
                    src={event.imageUrl}
                    alt={event.name}
                    className="w-20 h-14 object-cover rounded-lg"
                  />
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-sm line-clamp-1">{event.name}</h3>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                      <Calendar className="h-3 w-3" />
                      <span>{formatDate(event.date)}</span>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <MapPin className="h-3 w-3" />
                      <span className="line-clamp-1">{event.venue.name}</span>
                    </div>
                  </div>
                </div>

                {/* Seats */}
                <div className="border-t border-border pt-4">
                  <p className="text-sm font-medium mb-2">Selected Seats</p>
                  <div className="flex flex-wrap gap-1.5">
                    {seats.map((seat) => (
                      <Badge key={seat.id} variant="outline" className="text-xs">
                        {seat.row}{seat.number}
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* Pricing */}
                <div className="border-t border-border pt-4 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">
                      Tickets ({seats.length}x)
                    </span>
                    <span>{formatPrice(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Service Fee</span>
                    <span>{formatPrice(serviceFee)}</span>
                  </div>
                  <div className="flex justify-between font-semibold pt-2 border-t border-border">
                    <span>Total</span>
                    <span className="text-lg">{formatPrice(total)}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
