"use client"

import * as React from "react"
import * as SelectPrimitive from "@radix-ui/react-select"
import { CheckIcon, ChevronDownIcon, ChevronUpIcon } from "lucide-react"

import { cn } from "@/lib/utils"

function Select({
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Root>) {
  return <SelectPrimitive.Root data-slot="select" {...props} />
}

function SelectGroup({
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Group>) {
  return <SelectPrimitive.Group data-slot="select-group" {...props} />
}

function SelectValue({
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Value>) {
  return <SelectPrimitive.Value data-slot="select-value" {...props} />
}

function SelectTrigger({
  className,
  children,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Trigger>) {
  return (
    <SelectPrimitive.Trigger
      data-slot="select-trigger"
      className={cn(
        // Base styles
        "flex h-11 w-full items-center justify-between gap-2 rounded-xl px-4 py-2.5 text-sm font-medium",
        // Modern background with subtle gradient
        "bg-gradient-to-b from-background to-muted/30",
        // Border styling
        "border border-input/80 shadow-sm",
        // Ring effect for depth
        "ring-1 ring-black/5 dark:ring-white/5",
        // Text styling
        "text-foreground placeholder:text-muted-foreground",
        // Transitions
        "transition-all duration-200 ease-out",
        // Focus states
        "focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50",
        "focus:shadow-md focus:shadow-primary/10",
        // Hover states
        "hover:border-primary/40 hover:shadow-md hover:bg-gradient-to-b hover:from-background hover:to-primary/5",
        // Open state
        "data-[state=open]:ring-2 data-[state=open]:ring-primary/30 data-[state=open]:border-primary/50",
        "data-[state=open]:shadow-lg data-[state=open]:shadow-primary/10",
        // Disabled state
        "disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:shadow-sm",
        // Truncate text
        "[&>span]:line-clamp-1 [&>span]:text-left",
        className
      )}
      {...props}
    >
      {children}
      <SelectPrimitive.Icon asChild>
        <ChevronDownIcon className="h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200 data-[state=open]:rotate-180" />
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
  )
}

function SelectContent({
  className,
  children,
  position = "popper",
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Content>) {
  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Content
        data-slot="select-content"
        className={cn(
          // Base styles
          "relative z-50 max-h-80 min-w-[12rem] overflow-hidden rounded-xl",
          // Modern glass background with blur
          "bg-popover/98 backdrop-blur-xl backdrop-saturate-150",
          // Refined border and shadow
          "border border-border/40 shadow-2xl shadow-black/15",
          // Ring effect for depth
          "ring-1 ring-white/10",
          // Inner glow effect
          "before:absolute before:inset-0 before:rounded-xl before:bg-gradient-to-b before:from-white/5 before:to-transparent before:pointer-events-none",
          // Dark mode adjustments
          "dark:bg-popover/95 dark:border-white/10 dark:shadow-black/40 dark:ring-white/5",
          // Animations
          "data-[state=open]:animate-in data-[state=closed]:animate-out",
          "data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0",
          "data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95",
          "data-[side=bottom]:slide-in-from-top-3 data-[side=left]:slide-in-from-right-3",
          "data-[side=right]:slide-in-from-left-3 data-[side=top]:slide-in-from-bottom-3",
          position === "popper" &&
            "data-[side=bottom]:translate-y-1.5 data-[side=left]:-translate-x-1.5 data-[side=right]:translate-x-1.5 data-[side=top]:-translate-y-1.5",
          className
        )}
        position={position}
        {...props}
      >
        <SelectScrollUpButton />
        <SelectPrimitive.Viewport
          className={cn(
            "p-2 space-y-0.5",
            position === "popper" &&
              "h-[var(--radix-select-trigger-height)] w-full min-w-[var(--radix-select-trigger-width)]"
          )}
        >
          {children}
        </SelectPrimitive.Viewport>
        <SelectScrollDownButton />
      </SelectPrimitive.Content>
    </SelectPrimitive.Portal>
  )
}

function SelectLabel({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Label>) {
  return (
    <SelectPrimitive.Label
      data-slot="select-label"
      className={cn(
        "px-3 py-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground/70",
        className
      )}
      {...props}
    />
  )
}

function SelectItem({
  className,
  children,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Item>) {
  return (
    <SelectPrimitive.Item
      data-slot="select-item"
      className={cn(
        // Base styles
        "relative flex w-full cursor-pointer select-none items-center rounded-lg py-3 pl-10 pr-4 text-sm font-medium outline-none",
        // Smooth transitions
        "transition-all duration-200 ease-out",
        // Default state
        "text-foreground/80",
        // Focus/hover states with gradient accent
        "focus:bg-gradient-to-r focus:from-primary/15 focus:via-primary/10 focus:to-transparent",
        "focus:text-foreground focus:pl-11",
        "hover:bg-gradient-to-r hover:from-primary/12 hover:via-primary/8 hover:to-transparent",
        "hover:text-foreground hover:pl-11",
        // Active/Selected state
        "data-[state=checked]:bg-gradient-to-r data-[state=checked]:from-primary/20 data-[state=checked]:via-primary/10 data-[state=checked]:to-transparent",
        "data-[state=checked]:text-primary data-[state=checked]:font-semibold",
        "data-[state=checked]:border-l-2 data-[state=checked]:border-primary",
        // Disabled state
        "data-[disabled]:pointer-events-none data-[disabled]:opacity-40",
        className
      )}
      {...props}
    >
      <span className="absolute left-2.5 flex h-5 w-5 items-center justify-center">
        <SelectPrimitive.ItemIndicator className="animate-in zoom-in-50 fade-in duration-200">
          <div className="flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-br from-primary to-primary/80 shadow-md shadow-primary/40 ring-2 ring-primary/20">
            <CheckIcon className="h-3 w-3 text-primary-foreground drop-shadow-sm" strokeWidth={3} />
          </div>
        </SelectPrimitive.ItemIndicator>
      </span>
      <SelectPrimitive.ItemText className="truncate">{children}</SelectPrimitive.ItemText>
    </SelectPrimitive.Item>
  )
}

function SelectSeparator({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Separator>) {
  return (
    <SelectPrimitive.Separator
      data-slot="select-separator"
      className={cn(
        "-mx-1.5 my-1.5 h-px bg-gradient-to-r from-transparent via-border to-transparent",
        className
      )}
      {...props}
    />
  )
}

function SelectScrollUpButton({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.ScrollUpButton>) {
  return (
    <SelectPrimitive.ScrollUpButton
      data-slot="select-scroll-up-button"
      className={cn(
        "flex cursor-pointer items-center justify-center py-2",
        "bg-gradient-to-b from-popover via-popover to-transparent",
        "hover:text-primary transition-colors duration-150",
        className
      )}
      {...props}
    >
      <ChevronUpIcon className="h-4 w-4 animate-bounce" />
    </SelectPrimitive.ScrollUpButton>
  )
}

function SelectScrollDownButton({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.ScrollDownButton>) {
  return (
    <SelectPrimitive.ScrollDownButton
      data-slot="select-scroll-down-button"
      className={cn(
        "flex cursor-pointer items-center justify-center py-2",
        "bg-gradient-to-t from-popover via-popover to-transparent",
        "hover:text-primary transition-colors duration-150",
        className
      )}
      {...props}
    >
      <ChevronDownIcon className="h-4 w-4 animate-bounce" />
    </SelectPrimitive.ScrollDownButton>
  )
}

export {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectScrollDownButton,
  SelectScrollUpButton,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
}
