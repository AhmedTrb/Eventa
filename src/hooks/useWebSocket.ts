import { useEffect, useState, useCallback } from "react";
import { wsService } from "@/services/websocket";
import { WebSocketMessage } from "@/types";

export function useWebSocket() {
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    // Check initial status
    setIsConnected(wsService.getConnectionStatus());

    const unsubConnect = wsService.onConnect(() => setIsConnected(true));
    const unsubDisconnect = wsService.onDisconnect(() => setIsConnected(false));

    return () => {
      unsubConnect();
      unsubDisconnect();
    };
  }, []);

  const subscribe = useCallback((type: string, handler: (message: WebSocketMessage) => void) => {
    return wsService.subscribe(type, handler);
  }, []);

  const send = useCallback((message: Omit<WebSocketMessage, "timestamp">) => {
    wsService.send(message);
  }, []);

  return { isConnected, subscribe, send };
}

export function useSeatUpdates(eventId: string, onUpdate: (seats: Array<{ id: string; status: string }>) => void) {
  const { subscribe } = useWebSocket();

  useEffect(() => {
    const unsubscribe = subscribe("SEAT_UPDATE", (message) => {
      const payload = message.payload as { eventId: string; seats: Array<{ id: string; status: string }> };
      if (payload.eventId === eventId) {
        onUpdate(payload.seats);
      }
    });

    return unsubscribe;
  }, [eventId, onUpdate, subscribe]);
}

export function useQueueUpdates(registrationId: string, onUpdate: (data: { position: number; status: string }) => void) {
  const { subscribe } = useWebSocket();

  useEffect(() => {
    const unsubscribe = subscribe("QUEUE_UPDATE", (message) => {
      const payload = message.payload as { registrationId: string; position: number; status: string };
      if (payload.registrationId === registrationId) {
        onUpdate({ position: payload.position, status: payload.status });
      }
    });

    return unsubscribe;
  }, [registrationId, onUpdate, subscribe]);
}
