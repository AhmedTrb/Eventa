import { Badge } from "@/components/ui/badge";
import { EventStatus, TicketStatus, QueueStatus } from "@/types";
import { cn } from "@/lib/utils";

// Event Status Badge
interface EventStatusBadgeProps {
  status: EventStatus;
  className?: string;
}

const eventStatusConfig: Record<EventStatus, { variant: "upcoming" | "ongoing" | "completed" | "cancelled"; label: string }> = {
  [EventStatus.UPCOMING]: { variant: "upcoming", label: "Upcoming" },
  [EventStatus.ONGOING]: { variant: "ongoing", label: "Live Now" },
  [EventStatus.COMPLETED]: { variant: "completed", label: "Completed" },
  [EventStatus.CANCELLED]: { variant: "cancelled", label: "Cancelled" },
};

export function EventStatusBadge({ status, className }: EventStatusBadgeProps) {
  const config = eventStatusConfig[status];
  return (
    <Badge variant={config.variant} className={className}>
      {config.label}
    </Badge>
  );
}

// Ticket Status Badge
interface TicketStatusBadgeProps {
  status: TicketStatus;
  className?: string;
}

const ticketStatusConfig: Record<TicketStatus, { variant: "pending" | "confirmed" | "cancelled"; label: string }> = {
  [TicketStatus.PENDING]: { variant: "pending", label: "Pending" },
  [TicketStatus.CONFIRMED]: { variant: "confirmed", label: "Confirmed" },
  [TicketStatus.CANCELLED]: { variant: "cancelled", label: "Cancelled" },
};

export function TicketStatusBadge({ status, className }: TicketStatusBadgeProps) {
  const config = ticketStatusConfig[status];
  return (
    <Badge variant={config.variant} className={className}>
      {config.label}
    </Badge>
  );
}

// Queue Status Badge
interface QueueStatusBadgeProps {
  status: QueueStatus;
  className?: string;
}

export function QueueStatusBadge({ status, className }: QueueStatusBadgeProps) {
  const statusStyles: Record<QueueStatus, { bg: string; text: string; label: string }> = {
    [QueueStatus.WAITING]: {
      bg: "bg-muted",
      text: "text-muted-foreground",
      label: "Waiting in Queue",
    },
    [QueueStatus.PROCESSING]: {
      bg: "bg-accent/15",
      text: "text-accent",
      label: "Processing",
    },
    [QueueStatus.CONFIRMED]: {
      bg: "bg-success/15",
      text: "text-success",
      label: "Confirmed",
    },
    [QueueStatus.FAILED]: {
      bg: "bg-destructive/15",
      text: "text-destructive",
      label: "Failed",
    },
  };

  const style = statusStyles[status];
  
  return (
    <Badge
      className={cn(
        "border-transparent",
        style.bg,
        style.text,
        status === QueueStatus.PROCESSING && "animate-pulse",
        className
      )}
    >
      {style.label}
    </Badge>
  );
}

// Availability Badge
interface AvailabilityBadgeProps {
  available: number;
  total: number;
  className?: string;
}

export function AvailabilityBadge({ available, total, className }: AvailabilityBadgeProps) {
  const percentage = (available / total) * 100;
  
  if (available === 0) {
    return (
      <Badge variant="soldout" className={className}>
        Sold Out
      </Badge>
    );
  }
  
  if (percentage < 10) {
    return (
      <Badge variant="sellingfast" className={className}>
        Almost Gone
      </Badge>
    );
  }
  
  if (percentage < 25) {
    return (
      <Badge variant="sellingfast" className={cn("animate-none", className)}>
        Selling Fast
      </Badge>
    );
  }
  
  return (
    <Badge variant="available" className={className}>
      Available
    </Badge>
  );
}
