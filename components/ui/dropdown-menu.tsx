"use client"

import * as React from "react"
import * as DropdownMenuPrimitive from "@radix-ui/react-dropdown-menu"
import { CheckIcon, ChevronRightIcon, CircleIcon } from "lucide-react"

import { cn } from "@/lib/utils"

function DropdownMenu({
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Root>) {
  return <DropdownMenuPrimitive.Root data-slot="dropdown-menu" {...props} />
}

function DropdownMenuPortal({
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Portal>) {
  return (
    <DropdownMenuPrimitive.Portal data-slot="dropdown-menu-portal" {...props} />
  )
}

function DropdownMenuTrigger({
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Trigger>) {
  return (
    <DropdownMenuPrimitive.Trigger
      data-slot="dropdown-menu-trigger"
      {...props}
    />
  )
}

function DropdownMenuContent({
  className,
  sideOffset = 6,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Content>) {
  return (
    <DropdownMenuPrimitive.Portal>
      <DropdownMenuPrimitive.Content
        data-slot="dropdown-menu-content"
        sideOffset={sideOffset}
        className={cn(
          // Base styles
          "z-50 min-w-[12rem] overflow-hidden rounded-xl p-1.5",
          // Modern glass background with blur
          "bg-popover/95 backdrop-blur-xl backdrop-saturate-150",
          // Refined border and shadow
          "border border-border/50 shadow-xl shadow-black/10",
          // Ring effect for depth
          "ring-1 ring-white/10",
          // Dark mode adjustments
          "dark:bg-popover/90 dark:border-white/10 dark:shadow-black/30 dark:ring-white/5",
          // Animations
          "data-[state=open]:animate-in data-[state=closed]:animate-out",
          "data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0",
          "data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95",
          "data-[side=bottom]:slide-in-from-top-3 data-[side=left]:slide-in-from-right-3",
          "data-[side=right]:slide-in-from-left-3 data-[side=top]:slide-in-from-bottom-3",
          className
        )}
        {...props}
      />
    </DropdownMenuPrimitive.Portal>
  )
}

function DropdownMenuGroup({
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Group>) {
  return (
    <DropdownMenuPrimitive.Group data-slot="dropdown-menu-group" {...props} />
  )
}

function DropdownMenuItem({
  className,
  inset,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Item> & {
  inset?: boolean
}) {
  return (
    <DropdownMenuPrimitive.Item
      data-slot="dropdown-menu-item"
      className={cn(
        // Base styles
        "relative flex cursor-pointer select-none items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium outline-none",
        // Default state
        "text-foreground/80",
        // Smooth transitions
        "transition-all duration-200 ease-out",
        // Focus/hover states with gradient accent and left border
        "focus:bg-gradient-to-r focus:from-primary/15 focus:via-primary/8 focus:to-transparent",
        "focus:text-foreground focus:border-l-2 focus:border-primary focus:pl-[calc(0.75rem-2px)]",
        "hover:bg-gradient-to-r hover:from-primary/12 hover:via-primary/6 hover:to-transparent",
        "hover:text-foreground",
        // Active state
        "active:scale-[0.98] active:bg-primary/20",
        // Disabled state
        "data-[disabled]:pointer-events-none data-[disabled]:opacity-40",
        // Icon styling with animation
        "[&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-muted-foreground/70",
        "[&_svg]:transition-all [&_svg]:duration-200",
        "focus:[&_svg]:text-primary focus:[&_svg]:scale-110",
        "hover:[&_svg]:text-primary hover:[&_svg]:scale-105",
        inset && "pl-9",
        className
      )}
      {...props}
    />
  )
}

function DropdownMenuCheckboxItem({
  className,
  children,
  checked,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.CheckboxItem>) {
  return (
    <DropdownMenuPrimitive.CheckboxItem
      data-slot="dropdown-menu-checkbox-item"
      className={cn(
        // Base styles
        "relative flex cursor-pointer select-none items-center rounded-lg py-2.5 pl-9 pr-3 text-sm font-medium outline-none",
        // Smooth transitions
        "transition-all duration-150 ease-out",
        // Focus/hover states
        "focus:bg-gradient-to-r focus:from-primary/10 focus:to-primary/5",
        "hover:bg-gradient-to-r hover:from-primary/10 hover:to-primary/5",
        // Active state
        "active:scale-[0.98]",
        // Disabled state
        "data-[disabled]:pointer-events-none data-[disabled]:opacity-40",
        className
      )}
      checked={checked}
      {...props}
    >
      <span className="absolute left-2.5 flex h-4 w-4 items-center justify-center">
        <DropdownMenuPrimitive.ItemIndicator className="animate-in zoom-in-50 fade-in duration-150">
          <div className="flex h-4 w-4 items-center justify-center rounded-md bg-primary shadow-sm">
            <CheckIcon className="h-3 w-3 text-primary-foreground" strokeWidth={3} />
          </div>
        </DropdownMenuPrimitive.ItemIndicator>
      </span>
      {children}
    </DropdownMenuPrimitive.CheckboxItem>
  )
}

function DropdownMenuRadioGroup({
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.RadioGroup>) {
  return (
    <DropdownMenuPrimitive.RadioGroup
      data-slot="dropdown-menu-radio-group"
      {...props}
    />
  )
}

function DropdownMenuRadioItem({
  className,
  children,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.RadioItem>) {
  return (
    <DropdownMenuPrimitive.RadioItem
      data-slot="dropdown-menu-radio-item"
      className={cn(
        // Base styles
        "relative flex cursor-pointer select-none items-center rounded-lg py-2.5 pl-9 pr-3 text-sm font-medium outline-none",
        // Smooth transitions
        "transition-all duration-150 ease-out",
        // Focus/hover states
        "focus:bg-gradient-to-r focus:from-primary/10 focus:to-primary/5",
        "hover:bg-gradient-to-r hover:from-primary/10 hover:to-primary/5",
        // Active state
        "active:scale-[0.98]",
        // Disabled state
        "data-[disabled]:pointer-events-none data-[disabled]:opacity-40",
        className
      )}
      {...props}
    >
      <span className="absolute left-2.5 flex h-4 w-4 items-center justify-center">
        <DropdownMenuPrimitive.ItemIndicator className="animate-in zoom-in-50 fade-in duration-150">
          <div className="flex h-4 w-4 items-center justify-center rounded-full border-2 border-primary bg-primary/10">
            <CircleIcon className="h-2 w-2 fill-primary text-primary" />
          </div>
        </DropdownMenuPrimitive.ItemIndicator>
      </span>
      {children}
    </DropdownMenuPrimitive.RadioItem>
  )
}

function DropdownMenuLabel({
  className,
  inset,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Label> & {
  inset?: boolean
}) {
  return (
    <DropdownMenuPrimitive.Label
      data-slot="dropdown-menu-label"
      className={cn(
        "px-3 py-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground/70",
        inset && "pl-9",
        className
      )}
      {...props}
    />
  )
}

function DropdownMenuSeparator({
  className,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Separator>) {
  return (
    <DropdownMenuPrimitive.Separator
      data-slot="dropdown-menu-separator"
      className={cn(
        "-mx-1.5 my-1.5 h-px bg-gradient-to-r from-transparent via-border to-transparent",
        className
      )}
      {...props}
    />
  )
}

function DropdownMenuShortcut({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="dropdown-menu-shortcut"
      className={cn(
        "ml-auto text-xs tracking-widest text-muted-foreground/60",
        "rounded bg-muted/50 px-1.5 py-0.5 font-mono",
        className
      )}
      {...props}
    />
  )
}

function DropdownMenuSub({
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Sub>) {
  return <DropdownMenuPrimitive.Sub data-slot="dropdown-menu-sub" {...props} />
}

function DropdownMenuSubTrigger({
  className,
  inset,
  children,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.SubTrigger> & {
  inset?: boolean
}) {
  return (
    <DropdownMenuPrimitive.SubTrigger
      data-slot="dropdown-menu-sub-trigger"
      className={cn(
        // Base styles
        "flex cursor-pointer select-none items-center rounded-lg px-3 py-2.5 text-sm font-medium outline-none",
        // Smooth transitions
        "transition-all duration-150 ease-out",
        // Focus/hover states
        "focus:bg-gradient-to-r focus:from-primary/10 focus:to-primary/5",
        "hover:bg-gradient-to-r hover:from-primary/10 hover:to-primary/5",
        "data-[state=open]:bg-accent/50",
        inset && "pl-9",
        className
      )}
      {...props}
    >
      {children}
      <ChevronRightIcon className="ml-auto h-4 w-4 text-muted-foreground transition-transform duration-200 group-data-[state=open]:rotate-90" />
    </DropdownMenuPrimitive.SubTrigger>
  )
}

function DropdownMenuSubContent({
  className,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.SubContent>) {
  return (
    <DropdownMenuPrimitive.SubContent
      data-slot="dropdown-menu-sub-content"
      className={cn(
        // Base styles
        "z-50 min-w-[12rem] overflow-hidden rounded-xl p-1.5",
        // Modern glass background with blur
        "bg-popover/95 backdrop-blur-xl backdrop-saturate-150",
        // Refined border and shadow
        "border border-border/50 shadow-xl shadow-black/10",
        // Ring effect for depth
        "ring-1 ring-white/10",
        // Dark mode adjustments
        "dark:bg-popover/90 dark:border-white/10 dark:shadow-black/30 dark:ring-white/5",
        // Animations
        "data-[state=open]:animate-in data-[state=closed]:animate-out",
        "data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0",
        "data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95",
        "data-[side=bottom]:slide-in-from-top-3 data-[side=left]:slide-in-from-right-3",
        "data-[side=right]:slide-in-from-left-3 data-[side=top]:slide-in-from-bottom-3",
        className
      )}
      {...props}
    />
  )
}

export {
  DropdownMenu,
  DropdownMenuPortal,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuItem,
  DropdownMenuCheckboxItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
}
