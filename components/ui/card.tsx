import * as React from "react"
import { Slot } from "@radix-ui/react-slot"

import { cn } from "@/lib/utils"

type CardVariant = "default" | "glass" | "gradient" | "interactive" | "elevated"
type CardPadding = "default" | "none"

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant
  asChild?: boolean
  padding?: CardPadding
}

const variantStyles: Record<CardVariant, string> = {
  default: "bg-card text-card-foreground",
  glass: "bg-card/50 backdrop-blur-sm",
  gradient: "bg-gradient-to-br from-card to-card/80",
  interactive: "bg-card hover:bg-card/90 cursor-pointer transition-colors",
  elevated: "bg-card text-card-foreground shadow-lg",
}

const paddingStyles: Record<CardPadding, string> = {
  default: "",
  none: "p-0",
}

const Card = React.forwardRef<HTMLDivElement, CardProps>(({ 
  className, 
  variant = "default", 
  asChild = false, 
  padding = "default", 
  ...props 
}, ref) => {
  const Comp = asChild ? Slot : "div"
  return (
    <Comp
      ref={ref}
      data-slot="card"
      className={cn(
        "rounded-xl border border-border shadow-sm relative",
        variantStyles[variant],
        paddingStyles[padding],
        className
      )}
      {...props}
    />
  )
})
Card.displayName = "Card"

function CardHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-header"
      className={cn("flex flex-col space-y-1.5 p-6", className)}
      {...props}
    />
  )
}

function CardTitle({ className, ...props }: React.ComponentProps<"h3">) {
  return (
    <h3
      data-slot="card-title"
      className={cn("text-lg font-semibold leading-none tracking-tight", className)}
      {...props}
    />
  )
}

function CardDescription({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="card-description"
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  )
}

function CardContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-content"
      className={cn("p-6 pt-0", className)}
      {...props}
    />
  )
}

function CardFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-footer"
      className={cn("flex items-center p-6 pt-0", className)}
      {...props}
    />
  )
}

export { Card, CardHeader, CardFooter, CardTitle, CardDescription, CardContent }
export type { CardProps }
