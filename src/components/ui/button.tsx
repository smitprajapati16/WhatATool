import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  asChild?: boolean;
  variant?: "primary" | "outline" | "ghost" | "link";
  size?: "sm" | "md" | "lg" | "icon";
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    
    const variants = {
      primary: "bg-primary text-primary-foreground border-2 border-foreground premium-shadow hover:premium-shadow-hover active:shadow-none active:translate-x-[4px] active:translate-y-[4px]",
      outline: "border-2 border-foreground bg-transparent hover:bg-muted text-foreground premium-shadow hover:premium-shadow-hover active:shadow-none active:translate-x-[4px] active:translate-y-[4px]",
      ghost: "bg-transparent hover:bg-muted text-foreground active:translate-y-px",
      link: "text-primary underline-offset-4 hover:underline active:opacity-70",
    };

    const sizes = {
      sm: "h-9 px-3 text-xs",
      md: "h-11 px-6 text-sm font-semibold",
      lg: "h-14 px-8 text-base font-bold",
      icon: "h-11 w-11",
    };

    return (
      <Comp
        className={cn(
          "inline-flex items-center justify-center font-sans premium-transition disabled:opacity-50 disabled:pointer-events-none uppercase tracking-wider cursor-pointer",
          variants[variant],
          sizes[size],
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button };
