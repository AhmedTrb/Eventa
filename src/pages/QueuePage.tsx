import { useState, useEffect, useMemo } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";
import { MainLayout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { 
  Users, 
  Clock, 
  AlertCircle,
  CheckCircle,
  ArrowRight,
  RefreshCw
} from "lucide-react";

type QueueStatus = "joining" | "waiting" | "ready" | "expired";

function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export default function QueuePage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  
  const event = useQuery(api.events.get, { id: id as Id<"events"> });
  const loading = event === undefined;

  const joinWaitingList = useMutation(api.waitingList.join);
  const leaveWaitingList = useMutation(api.waitingList.leave);
  const createOrderFromQueue = useMutation(api.orders.createFromQueue);

  const queueStatusQuery = useQuery(
    api.waitingList.getStatus,
    event ? { eventId: event._id } : "skip"
  );

  const [isProcessing, setIsProcessing] = useState(false);
  const [countdown, setCountdown] = useState(300); // 5 min to complete purchase
  
  const seatIds = useMemo(() => {
    if (!event) return [];
    const storedSeats = sessionStorage.getItem(`selectedSeats-${event._id}`);
    return storedSeats ? JSON.parse(storedSeats) : [];
  }, [event]);

  useEffect(() => {
    if (event && seatIds.length > 0 && !queueStatusQuery) {
      joinWaitingList({ eventId: event._id });
    }
  }, [event, seatIds, joinWaitingList, queueStatusQuery]);

  const { 
    queueStatus, 
    queuePosition, 
    totalInQueue, 
    estimatedWaitTime,
    waitingListEntryId,
  } = useMemo(() => {
    if (!queueStatusQuery) {
      return {
        queueStatus: "joining",
        queuePosition: 0,
        totalInQueue: 0,
        estimatedWaitTime: 0,
        waitingListEntryId: null,
      };
    }
    return queueStatusQuery;
  }, [queueStatusQuery]);

  // Countdown when ready
  useEffect(() => {
    if (queueStatus !== "ready") return;
    
    const interval = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          if (event) leaveWaitingList({ eventId: event._id });
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    
    return () => clearInterval(interval);
  }, [queueStatus, event, leaveWaitingList]);

  const handleProceedToCheckout = async () => {
    if (!waitingListEntryId) return;
    setIsProcessing(true);
    try {
      const { orderId } = await createOrderFromQueue({ waitingListEntryId, seatIds });
      navigate(`/confirmation/${orderId}`);
    } catch (error) {
      console.error("Checkout from queue failed", error);
      setIsProcessing(false);
      // Optionally show an error message to the user
    }
  };

  const handleRejoinQueue = () => {
    if (event) {
      setCountdown(300);
      joinWaitingList({ eventId: event._id });
    }
  };

  const progress = useMemo(() => {
    if (queueStatus === "joining") return 0;
    if (queueStatus === "ready" || queueStatus === "expired") return 100;
    if (totalInQueue === 0) return 0;
    return Math.round(((totalInQueue - queuePosition) / totalInQueue) * 100);
  }, [queueStatus, queuePosition, totalInQueue]);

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

  return (
    <MainLayout>
      <div className="container py-12">
        <div className="max-w-xl mx-auto">
          {/* Event Header */}
          <div className="text-center mb-8">
            <Badge variant="upcoming" className="mb-4">High Demand Event</Badge>
            <h1 className="text-2xl font-display font-bold mb-2">{event.name}</h1>
            <p className="text-muted-foreground">{event.venue.name}</p>
          </div>

          {/* Queue Status Card */}
          <Card className="mb-6">
            <CardContent className="p-8">
              {queueStatus === "joining" && (
                <div className="text-center">
                  <div className="w-16 h-16 rounded-full bg-accent/10 flex items-center justify-center mx-auto mb-4">
                    <LoadingSpinner size="lg" />
                  </div>
                  <h2 className="text-xl font-semibold mb-2">Joining Queue...</h2>
                  <p className="text-muted-foreground">
                    Please wait while we secure your place in line
                  </p>
                </div>
              )}

              {queueStatus === "waiting" && (
                <div className="text-center">
                  <div className="w-16 h-16 rounded-full bg-accent/10 flex items-center justify-center mx-auto mb-4">
                    <Users className="h-8 w-8 text-accent" />
                  </div>
                  <h2 className="text-xl font-semibold mb-2">You're in the Queue</h2>
                  <p className="text-muted-foreground mb-6">
                    Keep this page open - we'll notify you when it's your turn
                  </p>

                  {/* Queue Position */}
                  <div className="bg-muted/50 rounded-xl p-6 mb-6">
                    <div className="text-5xl font-display font-bold text-accent mb-2">
                      #{queuePosition.toLocaleString()}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Your position in queue
                    </p>
                  </div>

                  {/* Progress Bar */}
                  <div className="mb-6">
                    <Progress value={progress} className="h-2 mb-2" />
                    <p className="text-xs text-muted-foreground">
                      {progress}% complete • {totalInQueue.toLocaleString()} people in queue
                    </p>
                  </div>

                  {/* Estimated Wait */}
                  <div className="flex items-center justify-center gap-2 text-sm">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <span className="text-muted-foreground">
                      Estimated wait: <span className="font-medium text-foreground">
                        {Math.ceil(estimatedWaitTime / 60)} min
                      </span>
                    </span>
                  </div>
                </div>
              )}

              {queueStatus === "ready" && (
                <div className="text-center">
                  <div className="w-16 h-16 rounded-full bg-success/10 flex items-center justify-center mx-auto mb-4">
                    <CheckCircle className="h-8 w-8 text-success" />
                  </div>
                  <h2 className="text-xl font-semibold mb-2">It's Your Turn!</h2>
                  <p className="text-muted-foreground mb-6">
                    Complete your purchase before time runs out
                  </p>

                  {/* Countdown */}
                  <div className="bg-destructive/10 rounded-xl p-4 mb-6">
                    <div className="flex items-center justify-center gap-2 text-destructive">
                      <Clock className="h-5 w-5" />
                      <span className="text-2xl font-display font-bold">
                        {formatTime(countdown)}
                      </span>
                    </div>
                    <p className="text-xs text-destructive/80 mt-1">
                      Time remaining to complete purchase
                    </p>
                  </div>

                  {/* Selected Seats */}
                  <div className="mb-6">
                    <p className="text-sm text-muted-foreground mb-2">Your selected seats:</p>
                    <div className="flex flex-wrap justify-center gap-1.5">
                      {seatIds.slice(0, 5).map((seatId) => {
                        const parts = seatId.split("-");
                        const seatInfo = parts[parts.length - 1];
                        return (
                          <Badge key={seatId} variant="outline">
                            {seatInfo}
                          </Badge>
                        );
                      })}
                      {seatIds.length > 5 && (
                        <Badge variant="outline">+{seatIds.length - 5} more</Badge>
                      )}
                    </div>
                  </div>

                  <Button
                    variant="accent"
                    size="lg"
                    className="w-full"
                    onClick={handleProceedToCheckout}
                    disabled={isProcessing}
                  >
                    {isProcessing ? <LoadingSpinner /> : "Proceed to Checkout"}
                    <ArrowRight className="h-5 w-5 ml-2" />
                  </Button>
                </div>
              )}

              {queueStatus === "expired" && (
                <div className="text-center">
                  <div className="w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center mx-auto mb-4">
                    <AlertCircle className="h-8 w-8 text-destructive" />
                  </div>
                  <h2 className="text-xl font-semibold mb-2">Session Expired</h2>
                  <p className="text-muted-foreground mb-6">
                    Your time to complete the purchase has ended. Your seats have been released back to the pool.
                  </p>

                  <div className="space-y-3">
                    <Button
                      variant="accent"
                      className="w-full"
                      onClick={handleRejoinQueue}
                      disabled={isProcessing}
                    >
                      <RefreshCw className="h-4 w-4 mr-2" />
                      {isProcessing ? "Rejoining..." : "Rejoin Queue"}
                    </Button>
                    <Button
                      variant="outline"
                      className="w-full"
                      asChild
                    >
                      <Link to={`/events/${id}/seats`}>
                        Select Different Seats
                      </Link>
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Info */}
          <div className="text-center text-sm text-muted-foreground space-y-2">
            <p>Do not refresh or leave this page</p>
            <p>Your position is automatically saved</p>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
