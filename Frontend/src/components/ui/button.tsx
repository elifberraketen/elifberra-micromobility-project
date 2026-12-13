import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost";
  active?: boolean;
}

export function Button({ className, variant = "secondary", active, ...props }: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-medium transition-colors",
        "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-konya-teal",
        variant === "primary" && "bg-konya-clay text-white hover:bg-konya-clay/90",
        variant === "secondary" &&
          cn(
            "bg-white text-konya-blue shadow-md shadow-black/10 hover:bg-konya-sand",
            active && "bg-konya-blue text-white hover:bg-konya-blue/90"
          ),
        variant === "ghost" && "text-konya-blue hover:bg-black/5",
        className
      )}
      {...props}
    />
  );
}
