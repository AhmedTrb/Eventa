import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { useAuth as useClerkAuth, useUser as useClerkUser } from "@clerk/clerk-react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { User, AuthState, UserRole } from "@/types";

interface AuthContextType extends AuthState {
  login: () => void;
  logout: () => void;
  hasRole: (role: UserRole) => boolean;
  isAdmin: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const { isSignedIn, isLoaded: isClerkLoaded, signOut } = useClerkAuth();
  const { user: clerkUser } = useClerkUser();

  // Get user from Convex
  const convexUser = useQuery(api.users.get);
  const syncUser = useMutation(api.users.sync);

  const [isLoading, setIsLoading] = useState(true);

  // Sync user to Convex when Clerk user is available
  useEffect(() => {
    const sync = async () => {
      if (!clerkUser) return;

      try {
        await syncUser({
          name: clerkUser.fullName || clerkUser.firstName || "User",
          email: clerkUser.primaryEmailAddress?.emailAddress || "",
          avatarUrl: clerkUser.imageUrl,
        });
      } catch (error) {
        console.error("Failed to sync user:", error);
      }
    };

    if (isSignedIn && clerkUser) {
      sync();
    }
  }, [isSignedIn, clerkUser, syncUser]);

  // Update loading state
  useEffect(() => {
    // If not signed in, we are ready as soon as Clerk is loaded
    if (isClerkLoaded && !isSignedIn) {
      setIsLoading(false);
      return;
    }

    // If signed in, we need both Clerk and Convex data (or at least attempt to fetch Convex data)
    // api.users.get returns null if not found (which shouldn't happen after sync, but might briefly)
    // It returns undefined while loading
    if (isClerkLoaded && convexUser !== undefined) {
      setIsLoading(false);
    }
  }, [isClerkLoaded, isSignedIn, convexUser]);

  const appUser: User | null = convexUser ? {
    id: convexUser._id,
    name: convexUser.name,
    email: convexUser.email,
    role: convexUser.role as UserRole,
    avatarUrl: convexUser.avatarUrl,
    createdAt: new Date(convexUser._creationTime).toISOString(),
  } : null;

  const login = () => {
    // Redirect to login page which uses Clerk SignIn
    window.location.href = "/login";
  };

  const logout = async () => {
    await signOut();
  };

  const hasRole = (role: UserRole): boolean => {
    return appUser?.role === role;
  };

  const isAdmin = appUser?.role === UserRole.ADMIN;

  const contextValue: AuthContextType = {
    user: appUser,
    isAuthenticated: !!isSignedIn,
    isLoading,
    login,
    logout,
    hasRole,
    isAdmin,
  };

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
