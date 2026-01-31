import { SeatStatus } from "@/types";
import { cn } from "@/lib/utils";

interface SeatIconProps {
  status: SeatStatus;
  row: string;
  number: number;
  price?: number;
  isSelected?: boolean;
  onClick?: () => void;
  disabled?: boolean;
  size?: "sm" | "default" | "lg";
  className?: string;
}

const sizeClasses = {
  sm: "w-6 h-6 text-[10px]",
  default: "w-8 h-8 text-xs",
  lg: "w-10 h-10 text-sm",
};

export function SeatIcon({
  status,
  row,
  number,
  isSelected = false,
  onClick,
  disabled = false,
  size = "default",
  className,
}: SeatIconProps) {
  const isClickable = status === SeatStatus.AVAILABLE && !disabled;
  const displayStatus = isSelected ? SeatStatus.SELECTED : status;

  const statusClasses: Record<SeatStatus, string> = {
    [SeatStatus.AVAILABLE]: "seat-available",
    [SeatStatus.SELECTED]: "seat-selected",
    [SeatStatus.LOCKED]: "seat-locked",
    [SeatStatus.SOLD]: "seat-sold",
  };

  return (
    <button
      type="button"
      onClick={isClickable ? onClick : undefined}
      disabled={!isClickable}
      className={cn(
        "rounded-t-lg flex items-center justify-center font-medium transition-all",
        sizeClasses[size],
        statusClasses[displayStatus],
        isClickable && "hover:scale-110 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-1",
        className
      )}
      aria-label={`Seat ${row}${number} - ${status.toLowerCase()}`}
      title={`Row ${row}, Seat ${number}`}
    >
      {number}
    </button>
  );
}

// Seat Legend Component
export function SeatLegend() {
  return (
    <div className="flex flex-wrap gap-4 text-sm">
      <div className="flex items-center gap-2">
        <div className="w-5 h-5 rounded-t-md seat-available" />
        <span className="text-muted-foreground">Available</span>
      </div>
      <div className="flex items-center gap-2">
        <div className="w-5 h-5 rounded-t-md seat-selected" />
        <span className="text-muted-foreground">Selected</span>
      </div>
      <div className="flex items-center gap-2">
        <div className="w-5 h-5 rounded-t-md seat-locked" />
        <span className="text-muted-foreground">Locked</span>
      </div>
      <div className="flex items-center gap-2">
        <div className="w-5 h-5 rounded-t-md seat-sold" />
        <span className="text-muted-foreground">Sold</span>
      </div>
    </div>
  );
}
