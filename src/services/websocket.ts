// ============================================
// WEBSOCKET SERVICE - Real-time Updates
// Ready for backend integration
// ============================================

import { WebSocketMessage, SeatUpdatePayload, QueueStatus } from "@/types";

type MessageHandler = (message: WebSocketMessage) => void;
type ConnectionHandler = () => void;

export interface WebSocketConfig {
  url: string;
  reconnectAttempts?: number;
  reconnectDelay?: number;
}

class WebSocketService {
  private ws: WebSocket | null = null;
  private config: WebSocketConfig | null = null;
  private messageHandlers: Map<string, MessageHandler[]> = new Map();
  private connectionHandlers: { onConnect: ConnectionHandler[]; onDisconnect: ConnectionHandler[] } = {
    onConnect: [],
    onDisconnect: [],
  };
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 3000;
  private isConnected = false;
  private heartbeatInterval: number | null = null;

  // Singleton pattern
  private static instance: WebSocketService;

  static getInstance(): WebSocketService {
    if (!WebSocketService.instance) {
      WebSocketService.instance = new WebSocketService();
    }
    return WebSocketService.instance;
  }

  configure(config: WebSocketConfig): void {
    this.config = config;
    this.maxReconnectAttempts = config.reconnectAttempts ?? 5;
    this.reconnectDelay = config.reconnectDelay ?? 3000;
  }

  connect(): void {
    if (!this.config) {
      console.warn("[WebSocket] No configuration provided. Running in mock mode.");
      this.startMockMode();
      return;
    }

    try {
      this.ws = new WebSocket(this.config.url);

      this.ws.onopen = () => {
        console.log("[WebSocket] Connected");
        this.isConnected = true;
        this.reconnectAttempts = 0;
        this.startHeartbeat();
        this.connectionHandlers.onConnect.forEach((handler) => handler());
      };

      this.ws.onmessage = (event) => {
        try {
          const message: WebSocketMessage = JSON.parse(event.data);
          this.handleMessage(message);
        } catch (error) {
          console.error("[WebSocket] Failed to parse message:", error);
        }
      };

      this.ws.onclose = () => {
        console.log("[WebSocket] Disconnected");
        this.isConnected = false;
        this.stopHeartbeat();
        this.connectionHandlers.onDisconnect.forEach((handler) => handler());
        this.attemptReconnect();
      };

      this.ws.onerror = (error) => {
        console.error("[WebSocket] Error:", error);
      };
    } catch (error) {
      console.error("[WebSocket] Connection failed:", error);
      this.startMockMode();
    }
  }

  disconnect(): void {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.stopHeartbeat();
    this.isConnected = false;
  }

  // Subscribe to specific message types
  subscribe(type: string, handler: MessageHandler): () => void {
    if (!this.messageHandlers.has(type)) {
      this.messageHandlers.set(type, []);
    }
    this.messageHandlers.get(type)!.push(handler);

    // Return unsubscribe function
    return () => {
      const handlers = this.messageHandlers.get(type);
      if (handlers) {
        const index = handlers.indexOf(handler);
        if (index > -1) {
          handlers.splice(index, 1);
        }
      }
    };
  }

  // Connection state handlers
  onConnect(handler: ConnectionHandler): () => void {
    this.connectionHandlers.onConnect.push(handler);
    return () => {
      const index = this.connectionHandlers.onConnect.indexOf(handler);
      if (index > -1) {
        this.connectionHandlers.onConnect.splice(index, 1);
      }
    };
  }

  onDisconnect(handler: ConnectionHandler): () => void {
    this.connectionHandlers.onDisconnect.push(handler);
    return () => {
      const index = this.connectionHandlers.onDisconnect.indexOf(handler);
      if (index > -1) {
        this.connectionHandlers.onDisconnect.splice(index, 1);
      }
    };
  }

  // Send message to server
  send(message: Omit<WebSocketMessage, "timestamp">): void {
    const fullMessage: WebSocketMessage = {
      ...message,
      timestamp: new Date().toISOString(),
    };

    if (this.ws && this.isConnected) {
      this.ws.send(JSON.stringify(fullMessage));
    } else {
      console.warn("[WebSocket] Not connected. Message not sent:", fullMessage);
    }
  }

  getConnectionStatus(): boolean {
    return this.isConnected;
  }

  private handleMessage(message: WebSocketMessage): void {
    const handlers = this.messageHandlers.get(message.type);
    if (handlers) {
      handlers.forEach((handler) => handler(message));
    }

    // Also notify "all" subscribers
    const allHandlers = this.messageHandlers.get("*");
    if (allHandlers) {
      allHandlers.forEach((handler) => handler(message));
    }
  }

  private attemptReconnect(): void {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.log("[WebSocket] Max reconnect attempts reached. Falling back to mock mode.");
      this.startMockMode();
      return;
    }

    this.reconnectAttempts++;
    console.log(`[WebSocket] Reconnecting... Attempt ${this.reconnectAttempts}/${this.maxReconnectAttempts}`);

    setTimeout(() => {
      this.connect();
    }, this.reconnectDelay);
  }

  private startHeartbeat(): void {
    this.heartbeatInterval = window.setInterval(() => {
      this.send({ type: "HEARTBEAT", payload: null });
    }, 30000);
  }

  private stopHeartbeat(): void {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
      this.heartbeatInterval = null;
    }
  }

  // Mock mode for development/demo
  private startMockMode(): void {
    console.log("[WebSocket] Running in mock mode");
    this.isConnected = true;
    this.connectionHandlers.onConnect.forEach((handler) => handler());

    // Simulate occasional seat updates
    setInterval(() => {
      const mockSeatUpdate: WebSocketMessage = {
        type: "SEAT_UPDATE",
        payload: {
          eventId: "evt-1",
          seats: [
            {
              id: `seat-${Math.random().toString(36).substr(2, 9)}`,
              status: Math.random() > 0.5 ? "LOCKED" : "AVAILABLE",
              lockedUntil: new Date(Date.now() + 300000).toISOString(),
            },
          ],
        } as SeatUpdatePayload,
        timestamp: new Date().toISOString(),
      };
      this.handleMessage(mockSeatUpdate);
    }, 10000);
  }
}

export const wsService = WebSocketService.getInstance();
export default wsService;
