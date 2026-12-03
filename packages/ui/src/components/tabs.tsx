"use client";

import * as React from "react";
import {
  Tabs as TabsPrimitive,
  TabsList as TabsListPrimitive,
  TabsPanel as TabsPanelPrimitive,
  TabsTab as TabsTabPrimitive,
} from "@ui-sdk/react/tabs";

import { cn } from "@repo/ui/lib/cn";

type WithClassName<T extends React.ElementType> = Omit<
  React.ComponentProps<T>,
  "className"
> & {
  className?: string;
};

function Tabs({ className, ...props }: WithClassName<typeof TabsPrimitive>) {
  return (
    <TabsPrimitive
      className={cn("my-6 flex flex-col overflow-hidden rounded-xl border bg-secondary", className)}
      {...props}
    />
  );
}

function TabsList({ className, ...props }: WithClassName<typeof TabsListPrimitive>) {
  return (
    <TabsListPrimitive
      className={cn("not-prose flex gap-3.5 overflow-x-auto px-4 text-secondary-foreground", className)}
      {...props}
    />
  );
}

function TabsTab({ className, ...props }: WithClassName<typeof TabsTabPrimitive>) {
  return (
    <TabsTabPrimitive
      data-sound="select"
      className={cn(
        "inline-flex items-center gap-2 border-b border-transparent py-2 text-sm font-medium whitespace-nowrap text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:text-foreground aria-selected:border-primary aria-selected:text-primary",
        className,
      )}
      {...props}
    />
  );
}

function TabsPanel({ className, ...props }: WithClassName<typeof TabsPanelPrimitive>) {
  return (
    <TabsPanelPrimitive
      className={cn(
        "prose-no-margin rounded-xl bg-background p-4 outline-none focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:ring-inset",
        className,
      )}
      {...props}
    />
  );
}

export { Tabs, TabsList, TabsPanel, TabsTab };
