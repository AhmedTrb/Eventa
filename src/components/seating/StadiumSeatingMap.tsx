import { useState, useCallback } from "react";
import { Seat, SeatStatus, VenueSection } from "@/types";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Minus, Plus, Check } from "lucide-react";

interface StadiumSeatingMapProps {
  venueName: string;
  sections: VenueSection[];
  eventId: string;
  soldSeats?: string[];
  lockedSeats?: string[];
  selectedSeats: Seat[];
  onSeatSelect: (seat: Seat) => void;
  onSeatDeselect: (seatId: string) => void;
}

// Stadium sections configuration with SVG paths
const STADIUM_SECTIONS = [
  { id: "north", name: "North Stand", path: "M 80 20 L 320 20 L 300 60 L 100 60 Z", labelX: 200, labelY: 40 },
  { id: "south", name: "South Stand", path: "M 100 180 L 300 180 L 320 220 L 80 220 Z", labelX: 200, labelY: 200 },
  { id: "east", name: "East Stand", path: "M 320 20 L 360 50 L 360 190 L 320 220 L 300 180 L 300 60 Z", labelX: 335, labelY: 120 },
  { id: "west", name: "West Stand", path: "M 80 20 L 100 60 L 100 180 L 80 220 L 40 190 L 40 50 Z", labelX: 65, labelY: 120 },
  { id: "ne", name: "NE Corner", path: "M 320 20 L 360 50 L 340 70 L 300 60 Z", labelX: 330, labelY: 45 },
  { id: "nw", name: "NW Corner", path: "M 80 20 L 100 60 L 60 70 L 40 50 Z", labelX: 70, labelY: 45 },
  { id: "se", name: "SE Corner", path: "M 300 180 L 340 170 L 360 190 L 320 220 Z", labelX: 330, labelY: 195 },
  { id: "sw", name: "SW Corner", path: "M 100 180 L 80 220 L 40 190 L 60 170 Z", labelX: 70, labelY: 195 },
];

export function StadiumSeatingMap({
  venueName,
  sections,
  eventId,
  selectedSeats,
  onSeatSelect,
  onSeatDeselect,
}: StadiumSeatingMapProps) {
  const [hoveredSection, setHoveredSection] = useState<string | null>(null);
  const [selectedSectionId, setSelectedSectionId] = useState<string | null>(null);
  const [ticketCount, setTicketCount] = useState(1);

  // Map venue sections to stadium layout
  const sectionMap = new Map(sections.map((s, i) => [STADIUM_SECTIONS[i % STADIUM_SECTIONS.length].id, s]));

  const getSelectedCountForSection = (sectionId: string) => {
    const venueSection = sectionMap.get(sectionId);
    if (!venueSection) return 0;
    return selectedSeats.filter(s => s.sectionId === venueSection.id).length;
  };

  const handleSectionClick = (stadiumSectionId: string) => {
    setSelectedSectionId(stadiumSectionId);
    setTicketCount(1);
  };

  const handleAddTickets = useCallback(() => {
    if (!selectedSectionId) return;
    const venueSection = sectionMap.get(selectedSectionId);
    if (!venueSection) return;

    // Generate seat entries for the count
    for (let i = 0; i < ticketCount; i++) {
      const existingCount = selectedSeats.filter(s => s.sectionId === venueSection.id).length;
      const seatNumber = existingCount + i + 1;
      const seat: Seat = {
        id: `${eventId}-${venueSection.id}-${seatNumber}`,
        row: venueSection.name,
        number: seatNumber,
        sectionId: venueSection.id,
        status: SeatStatus.SELECTED,
        priceTier: venueSection.priceTier,
      };
      onSeatSelect(seat);
    }
    setSelectedSectionId(null);
  }, [selectedSectionId, ticketCount, eventId, sectionMap, selectedSeats, onSeatSelect]);

  const getSectionColor = (stadiumSectionId: string) => {
    const venueSection = sectionMap.get(stadiumSectionId);
    if (!venueSection) return "hsl(var(--muted))";
    return venueSection.priceTier.color;
  };

  const selectedSection = selectedSectionId ? sectionMap.get(selectedSectionId) : null;

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between p-3 border-b border-border bg-card">
        <span className="font-medium text-sm">{venueName}</span>
        <span className="text-xs text-muted-foreground">Select a section</span>
      </div>

      {/* Stadium SVG Map */}
      <div className="flex-1 flex items-center justify-center bg-muted/30 p-4 overflow-hidden">
        <div className="w-full max-w-md">
          <svg viewBox="0 0 400 240" className="w-full h-auto">
            {/* Field/Pitch */}
            <rect x="100" y="60" width="200" height="120" rx="8" fill="hsl(var(--secondary))" opacity="0.3" />
            <text x="200" y="125" textAnchor="middle" className="text-[10px] fill-muted-foreground font-medium">
              FIELD
            </text>

            {/* Stadium Sections */}
            {STADIUM_SECTIONS.map((section) => {
              const venueSection = sectionMap.get(section.id);
              const isHovered = hoveredSection === section.id;
              const isSelected = selectedSectionId === section.id;
              const seatCount = getSelectedCountForSection(section.id);

              return (
                <g
                  key={section.id}
                  className="cursor-pointer transition-all"
                  onMouseEnter={() => setHoveredSection(section.id)}
                  onMouseLeave={() => setHoveredSection(null)}
                  onClick={() => handleSectionClick(section.id)}
                >
                  <path
                    d={section.path}
                    fill={getSectionColor(section.id)}
                    opacity={isHovered || isSelected ? 0.9 : 0.6}
                    stroke={isSelected ? "hsl(var(--accent))" : "white"}
                    strokeWidth={isSelected ? 3 : 1}
                    className="transition-all duration-150"
                  />
                  {/* Section label */}
                  <text
                    x={section.labelX}
                    y={section.labelY - 5}
                    textAnchor="middle"
                    className="text-[8px] fill-white font-semibold pointer-events-none"
                    style={{ textShadow: "0 1px 2px rgba(0,0,0,0.7)" }}
                  >
                    {section.name.split(" ")[0]}
                  </text>
                  {/* Price */}
                  {venueSection && (
                    <text
                      x={section.labelX}
                      y={section.labelY + 6}
                      textAnchor="middle"
                      className="text-[7px] fill-white/80 pointer-events-none"
                      style={{ textShadow: "0 1px 2px rgba(0,0,0,0.7)" }}
                    >
                      ${venueSection.priceTier.price}
                    </text>
                  )}
                  {/* Selected count badge */}
                  {seatCount > 0 && (
                    <g>
                      <circle cx={section.labelX + 15} cy={section.labelY - 10} r="8" fill="hsl(var(--accent))" />
                      <text
                        x={section.labelX + 15}
                        y={section.labelY - 7}
                        textAnchor="middle"
                        className="text-[8px] fill-accent-foreground font-bold pointer-events-none"
                      >
                        {seatCount}
                      </text>
                    </g>
                  )}
                </g>
              );
            })}
          </svg>

          {/* Section Selection Modal */}
          {selectedSection && (
            <div className="mt-4 p-4 bg-card border border-border rounded-lg">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h3 className="font-semibold text-sm">{selectedSection.name}</h3>
                  <p className="text-xs text-muted-foreground">
                    {selectedSection.priceTier.name} - ${selectedSection.priceTier.price} per ticket
                  </p>
                </div>
                <Badge variant="outline" style={{ borderColor: selectedSection.priceTier.color, color: selectedSection.priceTier.color }}>
                  {selectedSection.seatCount - getSelectedCountForSection(selectedSectionId!)} available
                </Badge>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-sm text-muted-foreground">Tickets:</span>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="icon-sm"
                      onClick={() => setTicketCount(Math.max(1, ticketCount - 1))}
                      disabled={ticketCount <= 1}
                    >
                      <Minus className="h-3 w-3" />
                    </Button>
                    <span className="w-8 text-center font-medium">{ticketCount}</span>
                    <Button
                      variant="outline"
                      size="icon-sm"
                      onClick={() => setTicketCount(Math.min(10, ticketCount + 1))}
                      disabled={ticketCount >= 10}
                    >
                      <Plus className="h-3 w-3" />
                    </Button>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Button variant="ghost" size="sm" onClick={() => setSelectedSectionId(null)}>
                    Cancel
                  </Button>
                  <Button variant="accent" size="sm" onClick={handleAddTickets}>
                    <Check className="h-4 w-4 mr-1" />
                    Add ${selectedSection.priceTier.price * ticketCount}
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* Legend */}
          <div className="mt-4 flex flex-wrap justify-center gap-3">
            {sections.slice(0, 4).map((section) => (
              <div key={section.id} className="flex items-center gap-1.5 text-xs">
                <div className="w-3 h-3 rounded" style={{ backgroundColor: section.priceTier.color }} />
                <span className="text-muted-foreground">
                  {section.priceTier.name} ${section.priceTier.price}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
