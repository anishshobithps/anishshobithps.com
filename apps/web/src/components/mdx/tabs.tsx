"use client";

import { type ReactNode, useCallback, useMemo, useState, useSyncExternalStore } from "react";
import { Tabs, TabsList, TabsPanel, TabsTab } from "@repo/ui/components/tabs";

const groupListeners = new Map<string, Set<() => void>>();

const storageKey = (groupId: string) => `tabs:${groupId}`;

const toValue = (label: string) => label.toLowerCase().replace(/\s+/g, "-");

function readGroup(groupId: string, persist: boolean) {
  try {
    const key = storageKey(groupId);
    return sessionStorage.getItem(key) ?? (persist ? localStorage.getItem(key) : null);
  } catch {
    return null;
  }
}

function writeGroup(groupId: string, persist: boolean, value: string) {
  try {
    const key = storageKey(groupId);
    sessionStorage.setItem(key, value);
    if (persist) localStorage.setItem(key, value);
  } catch {}
  groupListeners.get(groupId)?.forEach((listener) => listener());
}

interface MdxTabsProps {
  items?: string[];
  groupId?: string;
  persist?: boolean;
  defaultIndex?: number;
  label?: string;
  children?: ReactNode;
}

export function MdxTabs({
  items = [],
  groupId,
  persist = false,
  defaultIndex = 0,
  label = "Options",
  children,
}: MdxTabsProps) {
  const values = useMemo(() => items.map(toValue), [items]);
  const [local, setLocal] = useState<string | null>(values[defaultIndex] ?? values[0] ?? null);

  const subscribe = useCallback(
    (listener: () => void) => {
      if (!groupId) return () => {};
      const listeners = groupListeners.get(groupId) ?? new Set();
      listeners.add(listener);
      groupListeners.set(groupId, listeners);
      return () => {
        listeners.delete(listener);
      };
    },
    [groupId],
  );

  const stored = useSyncExternalStore(
    subscribe,
    () => (groupId ? readGroup(groupId, persist) : null),
    () => null,
  );

  const value = stored && values.includes(stored) ? stored : local;

  return (
    <Tabs
      value={value}
      onValueChange={(next) => {
        setLocal(next);
        if (groupId && next) writeGroup(groupId, persist, next);
      }}
      hiddenUntilFound
    >
      <TabsList aria-label={label}>
        {items.map((item, index) => (
          <TabsTab key={values[index]} value={values[index]!}>
            {item}
          </TabsTab>
        ))}
      </TabsList>
      {children}
    </Tabs>
  );
}

export function MdxTab({ value, children }: { value: string; children?: ReactNode }) {
  return <TabsPanel value={toValue(value)}>{children}</TabsPanel>;
}
