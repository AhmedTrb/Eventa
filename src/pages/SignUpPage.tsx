import { SignUp } from "@clerk/clerk-react";
import { Link } from "react-router-dom";
import { ArrowLeft, Ticket } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function SignUpPage() {
    return (
        <div className="min-h-screen bg-background flex flex-col">
            {/* Header */}
            <header className="border-b border-border">
                <div className="container flex items-center h-16">
                    <Link to="/" className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center">
                            <Ticket className="h-4 w-4 text-accent-foreground" />
                        </div>
                        <span className="font-display font-bold text-lg">Eventa</span>
                    </Link>
                </div>
            </header>

            <main className="flex-1 flex flex-col items-center justify-center p-4">
                <div className="w-full max-w-md mb-8">
                    <Button variant="ghost" asChild className="mb-4">
                        <Link to="/">
                            <ArrowLeft className="h-4 w-4 mr-2" />
                            Back to Home
                        </Link>
                    </Button>
                </div>

                <SignUp
                    signInUrl="/login"
                    forceRedirectUrl="/"
                />
            </main>
        </div>
    );
}
