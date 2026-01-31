import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default: "border-transparent bg-primary text-primary-foreground",
        secondary: "border-transparent bg-secondary text-secondary-foreground",
        destructive: "border-transparent bg-destructive text-destructive-foreground",
        outline: "text-foreground border-foreground/20",
        // Event status badges
        upcoming: "border-transparent bg-accent/15 text-accent",
        ongoing: "border-transparent bg-success/15 text-success",
        completed: "border-transparent bg-muted text-muted-foreground",
        cancelled: "border-transparent bg-destructive/15 text-destructive",
        // Ticket status badges
        pending: "border-transparent bg-warning/15 text-warning",
        confirmed: "border-transparent bg-success/15 text-success",
        // Seat availability
        available: "border-transparent bg-secondary/15 text-secondary",
        soldout: "border-transparent bg-foreground/10 text-foreground/60",
        sellingfast: "border-transparent bg-accent text-accent-foreground animate-pulse",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
