import { Link } from "react-router-dom";
import { Ticket } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-border bg-card mt-auto">
      <div className="container py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center">
                <Ticket className="h-4 w-4 text-accent-foreground" />
              </div>
              <span className="font-display font-bold text-lg">Eventa</span>
            </Link>
            <p className="text-sm text-muted-foreground">
              Premium event ticketing with real-time seat selection. Trusted by millions.
            </p>
          </div>

          {/* Events */}
          <div className="space-y-4">
            <h4 className="font-semibold text-sm">Events</h4>
            <ul className="space-y-2">
              <li>
                <Link to="/events?type=CONCERT" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                  Concerts
                </Link>
              </li>
              <li>
                <Link to="/events?type=SPORTS_EVENT" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                  Sports
                </Link>
              </li>
              <li>
                <Link to="/events?type=MOVIE" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                  Movies
                </Link>
              </li>
            </ul>
          </div>

          {/* Account */}
          <div className="space-y-4">
            <h4 className="font-semibold text-sm">Account</h4>
            <ul className="space-y-2">
              <li>
                <Link to="/my-tickets" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                  My Tickets
                </Link>
              </li>
              <li>
                <Link to="/profile" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                  Profile
                </Link>
              </li>
              <li>
                <Link to="/login" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                  Sign In
                </Link>
              </li>
            </ul>
          </div>

          {/* Support */}
          <div className="space-y-4">
            <h4 className="font-semibold text-sm">Support</h4>
            <ul className="space-y-2">
              <li>
                <a href="#" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                  Help Center
                </a>
              </li>
              <li>
                <a href="#" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                  Contact Us
                </a>
              </li>
              <li>
                <a href="#" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                  Terms of Service
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-border flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-sm text-muted-foreground">
            © 2025 Eventa. All rights reserved.
          </p>
          <p className="text-xs text-muted-foreground">
            Built for high-performance event ticketing
          </p>
        </div>
      </div>
    </footer>
  );
}
