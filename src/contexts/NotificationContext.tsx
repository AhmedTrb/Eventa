import { createContext, useContext, useState, useCallback, ReactNode, useEffect } from "react";
import { Notification } from "@/types";
import { toast } from "@/hooks/use-toast";
import { wsService } from "@/services/websocket";

interface NotificationContextType {
  notifications: Notification[];
  unreadCount: number;
  addNotification: (notification: Omit<Notification, "id" | "timestamp" | "read">) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  clearNotification: (id: string) => void;
  clearAll: () => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

// Mock initial notifications for demo
const mockNotifications: Notification[] = [
  {
    id: "notif-1",
    type: "BOOKING_CONFIRMED",
    title: "Booking Confirmed",
    message: "Your tickets for Coldplay concert have been confirmed!",
    timestamp: new Date(Date.now() - 86400000).toISOString(),
    read: false,
  },
  {
    id: "notif-2",
    type: "QUEUE_UPDATE",
    title: "Queue Position Updated",
    message: "You've moved up! Currently position 5 in queue.",
    timestamp: new Date(Date.now() - 3600000).toISOString(),
    read: true,
  },
];

export function NotificationProvider({ children }: { children: ReactNode }) {
  const [notifications, setNotifications] = useState<Notification[]>(mockNotifications);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const addNotification = useCallback((notification: Omit<Notification, "id" | "timestamp" | "read">) => {
    const newNotification: Notification = {
      ...notification,
      id: `notif-${Date.now()}`,
      timestamp: new Date().toISOString(),
      read: false,
    };

    setNotifications((prev) => [newNotification, ...prev]);

    // Also show a toast for immediate feedback
    toast({
      title: notification.title,
      description: notification.message,
    });
  }, []);

  const markAsRead = useCallback((id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  }, []);

  const markAllAsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const clearNotification = useCallback((id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const clearAll = useCallback(() => {
    setNotifications([]);
  }, []);

  // Listen for WebSocket notifications
  useEffect(() => {
    const unsubscribe = wsService.subscribe("NOTIFICATION", (message) => {
      const payload = message.payload as { type: Notification["type"]; title: string; message: string };
      addNotification({
        type: payload.type,
        title: payload.title,
        message: payload.message,
      });
    });

    return unsubscribe;
  }, [addNotification]);

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        addNotification,
        markAsRead,
        markAllAsRead,
        clearNotification,
        clearAll,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(NotificationContext);
  if (context === undefined) {
    throw new Error("useNotifications must be used within a NotificationProvider");
  }
  return context;
}
