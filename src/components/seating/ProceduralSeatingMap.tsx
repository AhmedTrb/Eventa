import { useState, useCallback, useMemo } from "react";
import { Seat, SeatStatus, PriceTier } from "@/types";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ZoomIn, ZoomOut, RotateCcw } from "lucide-react";

interface ProceduralSeatingMapProps {
  rows: number;
  columns: number;
  eventId: string;
  priceTiers: PriceTier[];
  soldSeats?: string[]; // Array of seat IDs that are sold
  lockedSeats?: string[]; // Array of seat IDs that are locked
  selectedSeats: Seat[];
  onSeatSelect: (seat: Seat) => void;
  onSeatDeselect: (seatId: string) => void;
}

// Generate row labels (A, B, C, ... AA, AB, etc.)
function getRowLabel(index: number): string {
  let label = "";
  while (index >= 0) {
    label = String.fromCharCode((index % 26) + 65) + label;
    index = Math.floor(index / 26) - 1;
  }
  return label;
}

// Determine price tier based on row position
function getPriceTierForRow(rowIndex: number, totalRows: number, priceTiers: PriceTier[]): PriceTier {
  if (priceTiers.length === 0) {
    return { id: "default", name: "Standard", price: 50, color: "#6B7280" };
  }
  
  const tierCount = priceTiers.length;
  const rowsPerTier = Math.ceil(totalRows / tierCount);
  const tierIndex = Math.min(Math.floor(rowIndex / rowsPerTier), tierCount - 1);
  
  // Reverse so front rows are premium
  return priceTiers[tierCount - 1 - tierIndex] || priceTiers[0];
}

export function ProceduralSeatingMap({
  rows,
  columns,
  eventId,
  priceTiers,
  soldSeats = [],
  lockedSeats = [],
  selectedSeats,
  onSeatSelect,
  onSeatDeselect,
}: ProceduralSeatingMapProps) {
  const [zoom, setZoom] = useState(0.8);
  const [panOffset, setPanOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  const selectedSeatIds = useMemo(
    () => new Set(selectedSeats.map((s) => s.id)),
    [selectedSeats]
  );

  const soldSeatIds = useMemo(() => new Set(soldSeats), [soldSeats]);
  const lockedSeatIds = useMemo(() => new Set(lockedSeats), [lockedSeats]);

  // Generate seat grid
  const seatGrid = useMemo(() => {
    const grid: Seat[][] = [];
    
    for (let r = 0; r < rows; r++) {
      const rowSeats: Seat[] = [];
      const rowLabel = getRowLabel(r);
      const priceTier = getPriceTierForRow(r, rows, priceTiers);
      
      for (let c = 0; c < columns; c++) {
        const seatNumber = c + 1;
        const seatId = `${eventId}-${rowLabel}${seatNumber}`;
        
        let status: SeatStatus = SeatStatus.AVAILABLE;
        if (soldSeatIds.has(seatId)) {
          status = SeatStatus.SOLD;
        } else if (lockedSeatIds.has(seatId)) {
          status = SeatStatus.LOCKED;
        } else if (selectedSeatIds.has(seatId)) {
          status = SeatStatus.SELECTED;
        }
        
        rowSeats.push({
          id: seatId,
          row: rowLabel,
          number: seatNumber,
          status,
          priceTier,
        });
      }
      grid.push(rowSeats);
    }
    
    return grid;
  }, [rows, columns, eventId, priceTiers, soldSeatIds, lockedSeatIds, selectedSeatIds]);

  const handleSeatClick = useCallback(
    (seat: Seat) => {
      if (seat.status === SeatStatus.SOLD || seat.status === SeatStatus.LOCKED) {
        return;
      }
      
      if (selectedSeatIds.has(seat.id)) {
        onSeatDeselect(seat.id);
      } else {
        onSeatSelect(seat);
      }
    },
    [selectedSeatIds, onSeatSelect, onSeatDeselect]
  );

  const handleZoomIn = () => setZoom((z) => Math.min(z + 0.15, 1.5));
  const handleZoomOut = () => setZoom((z) => Math.max(z - 0.15, 0.4));
  const handleReset = () => {
    setZoom(0.8);
    setPanOffset({ x: 0, y: 0 });
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button === 0) {
      setIsDragging(true);
      setDragStart({ x: e.clientX - panOffset.x, y: e.clientY - panOffset.y });
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging) {
      setPanOffset({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y,
      });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const getSeatClasses = (seat: Seat): string => {
    const baseClasses = "w-5 h-5 rounded-t-md text-[8px] font-medium transition-all duration-150 flex items-center justify-center";
    
    switch (seat.status) {
      case SeatStatus.AVAILABLE:
        return cn(
          baseClasses,
          "bg-secondary/20 border-2 border-secondary hover:bg-secondary hover:text-secondary-foreground cursor-pointer hover:scale-110"
        );
      case SeatStatus.SELECTED:
        return cn(
          baseClasses,
          "bg-accent text-accent-foreground border-2 border-accent shadow-lg shadow-accent/25 scale-105 cursor-pointer"
        );
      case SeatStatus.LOCKED:
        return cn(
          baseClasses,
          "bg-muted border-2 border-muted-foreground/30 cursor-not-allowed opacity-60"
        );
      case SeatStatus.SOLD:
        return cn(
          baseClasses,
          "bg-foreground/10 border-2 border-foreground/20 cursor-not-allowed"
        );
      default:
        return baseClasses;
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Toolbar */}
      <div className="flex items-center justify-between p-4 border-b border-border bg-card">
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon-sm" onClick={handleZoomOut}>
            <ZoomOut className="h-4 w-4" />
          </Button>
          <span className="text-sm font-medium w-16 text-center">{Math.round(zoom * 100)}%</span>
          <Button variant="outline" size="icon-sm" onClick={handleZoomIn}>
            <ZoomIn className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon-sm" onClick={handleReset}>
            <RotateCcw className="h-4 w-4" />
          </Button>
        </div>
        
        {/* Legend */}
        <div className="flex items-center gap-4 text-xs">
          <div className="flex items-center gap-1.5">
            <div className="w-4 h-4 rounded-t bg-secondary/20 border-2 border-secondary" />
            <span className="text-muted-foreground">Available</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-4 h-4 rounded-t bg-accent border-2 border-accent" />
            <span className="text-muted-foreground">Selected</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-4 h-4 rounded-t bg-foreground/10 border-2 border-foreground/20" />
            <span className="text-muted-foreground">Sold</span>
          </div>
        </div>
      </div>

      {/* Seating Area */}
      <div
        className="flex-1 overflow-auto bg-muted/30 cursor-grab active:cursor-grabbing"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        <div
          className="inline-flex flex-col items-center py-6 px-4 min-w-fit transition-transform"
          style={{
            transform: `scale(${zoom}) translate(${panOffset.x / zoom}px, ${panOffset.y / zoom}px)`,
            transformOrigin: "top left",
          }}
        >
          {/* Screen */}
          <div className="mb-6 w-64">
            <div className="h-1.5 bg-foreground/80 rounded-full shadow-lg shadow-foreground/20" />
            <p className="text-center text-[10px] text-muted-foreground mt-1 font-medium">SCREEN</p>
          </div>

          {/* Seat Grid */}
          <div className="space-y-1">
            {seatGrid.map((row, rowIndex) => (
              <div key={rowIndex} className="flex items-center gap-1">
                {/* Row Label Left */}
                <span className="w-4 text-[9px] font-medium text-muted-foreground text-right">
                  {row[0]?.row}
                </span>
                
                {/* Seats */}
                <div className="flex gap-0.5">
                  {row.map((seat, seatIndex) => {
                    // Add aisle gap in the middle
                    const hasAisle = columns > 10 && seatIndex === Math.floor(columns / 2);
                    
                    return (
                      <div key={seat.id} className={cn("flex", hasAisle && "ml-2")}>
                        <button
                          type="button"
                          className={getSeatClasses(seat)}
                          onClick={() => handleSeatClick(seat)}
                          disabled={seat.status === SeatStatus.SOLD || seat.status === SeatStatus.LOCKED}
                          title={`Row ${seat.row}, Seat ${seat.number} - ${seat.priceTier.name} ($${seat.priceTier.price})`}
                        >
                          {seat.number}
                        </button>
                      </div>
                    );
                  })}
                </div>
                
                {/* Row Label Right */}
                <span className="w-4 text-[9px] font-medium text-muted-foreground">
                  {row[0]?.row}
                </span>
              </div>
            ))}
          </div>
          
          {/* Price Tier Legend */}
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            {priceTiers.map((tier) => (
              <div key={tier.id} className="flex items-center gap-1.5 px-2 py-1 bg-card rounded-full border border-border">
                <div
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: tier.color }}
                />
                <span className="text-[10px] font-medium">{tier.name}</span>
                <span className="text-[10px] text-muted-foreground">${tier.price}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
