import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { NotificationProvider } from "@/contexts/NotificationContext";
import { AdminRoute, AuthenticatedRoute } from "@/components/ProtectedRoute";
import HomePage from "./pages/HomePage";
import EventsPage from "./pages/EventsPage";
import EventDetailPage from "./pages/EventDetailPage";
import SeatSelectionPage from "./pages/SeatSelectionPage";
import CheckoutPage from "./pages/CheckoutPage";
import QueuePage from "./pages/QueuePage";
import MyTicketsPage from "./pages/MyTicketsPage";
import ProfilePage from "./pages/ProfilePage";
import LoginPage from "./pages/LoginPage";
import SignUpPage from "./pages/SignUpPage";
import NotFound from "./pages/NotFound";

// Admin imports
import { AdminLayout } from "@/components/admin";
import {
  AdminOverviewPage,
  AdminEventsPage,
  AdminVenuesPage,
  AdminContentPage,
  AdminUsersPage,
  AdminTicketsPage,
  AdminAnalyticsPage,
  AdminSystemPage,
} from "./pages/admin";

// Initialize WebSocket service
import { wsService } from "@/services/websocket";

// Configure WebSocket (will use mock mode in development)
wsService.connect();

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      retry: 1,
    },
  },
});

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <NotificationProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              {/* Public routes */}
              <Route path="/" element={<HomePage />} />
              <Route path="/events" element={<EventsPage />} />
              <Route path="/events/:id" element={<EventDetailPage />} />
              <Route path="/events/:id/seats" element={<SeatSelectionPage />} />
              <Route path="/checkout/:id" element={<CheckoutPage />} />
              <Route path="/queue/:id" element={<QueuePage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<SignUpPage />} />

              {/* Protected user routes */}
              <Route path="/my-tickets" element={
                <AuthenticatedRoute>
                  <MyTicketsPage />
                </AuthenticatedRoute>
              } />
              <Route path="/profile/*" element={
                <AuthenticatedRoute>
                  <ProfilePage />
                </AuthenticatedRoute>
              } />

              {/* Protected admin routes */}
              <Route path="/admin" element={
                <AdminRoute>
                  <AdminLayout />
                </AdminRoute>
              }>
                <Route index element={<AdminOverviewPage />} />
                <Route path="events" element={<AdminEventsPage />} />
                <Route path="venues" element={<AdminVenuesPage />} />
                <Route path="content" element={<AdminContentPage />} />
                <Route path="users" element={<AdminUsersPage />} />
                <Route path="tickets" element={<AdminTicketsPage />} />
                <Route path="analytics" element={<AdminAnalyticsPage />} />
                <Route path="system" element={<AdminSystemPage />} />
              </Route>

              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </NotificationProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
