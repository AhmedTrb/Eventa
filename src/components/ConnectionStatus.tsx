import { useWebSocket } from "@/hooks/useWebSocket";
import { Wifi, WifiOff } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface ConnectionStatusProps {
  className?: string;
  showLabel?: boolean;
}

export function ConnectionStatus({ className, showLabel = false }: ConnectionStatusProps) {
  const { isConnected } = useWebSocket();

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <div
          className={cn(
            "flex items-center gap-2",
            className
          )}
        >
          {isConnected ? (
            <Wifi className="h-4 w-4 text-green-500" />
          ) : (
            <WifiOff className="h-4 w-4 text-muted-foreground" />
          )}
          {showLabel && (
            <span className={cn(
              "text-xs",
              isConnected ? "text-green-500" : "text-muted-foreground"
            )}>
              {isConnected ? "Connected" : "Offline"}
            </span>
          )}
        </div>
      </TooltipTrigger>
      <TooltipContent>
        <p>{isConnected ? "Real-time updates active" : "Reconnecting..."}</p>
      </TooltipContent>
    </Tooltip>
  );
}
