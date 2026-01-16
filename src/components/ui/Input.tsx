import * as React from "react";
import { cn } from "@/lib/utils";

/*
  APPLE-GRADE INPUT
  - Focus: Lightens background (if filled) or subtle blue ring.
  - Error: "Calm" warning color, no jarring red borders.
  - Typography: 16px minimum (to prevent iOS zoom).
*/

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: boolean;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, error, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "flex h-12 w-full rounded-xl border border-input bg-background/50 px-4 py-3 text-base shadow-sm backdrop-blur-sm transition-all duration-200 ease-[cubic-bezier(0.25,0.1,0.25,1)] file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:border-transparent disabled:cursor-not-allowed disabled:opacity-50",
          error && "border-destructive/50 focus-visible:ring-destructive",
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
Input.displayName = "Input";

export { Input };
