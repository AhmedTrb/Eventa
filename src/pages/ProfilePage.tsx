import { UserProfile } from "@clerk/clerk-react";
import { MainLayout } from "@/components/layout";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useToast } from "@/components/ui/use-toast";
import { ShieldAlert } from "lucide-react";

export default function ProfilePage() {
  const { user, isAdmin } = useAuth();
  const promoteToAdmin = useMutation(api.debug.promoteToAdmin);
  const { toast } = useToast();

  const handlePromote = async () => {
    try {
      await promoteToAdmin();
      toast({ title: "Success", description: "You are now an Admin! Refresh the page." });
      window.location.reload();
    } catch (e) {
      toast({ title: "Error", description: "Failed to promote.", variant: "destructive" });
    }
  };

  return (
    <MainLayout>
      <div className="container py-8 flex flex-col items-center gap-8">

        {/* DEBUG SECTION */}
        <div className="w-full max-w-[calc(100%-2rem)] md:max-w-3xl bg-muted/30 border border-muted rounded-lg p-4 text-center">
          <p className="font-mono text-xs text-muted-foreground mb-2">DEBUG INFO: Role = {user?.role || "Loading..."}</p>
          {!isAdmin && (
            <Button variant="destructive" size="sm" onClick={handlePromote} className="gap-2">
              <ShieldAlert className="h-4 w-4" />
              Force Promote Self to Admin (Dev Only)
            </Button>
          )}
          {isAdmin && (
            <p className="text-green-600 font-bold text-sm">✅ You have ADMIN privileges</p>
          )}
        </div>

        <UserProfile routing="path" path="/profile" />
      </div>
    </MainLayout>
  );
}
