"use client";

import { useEffect, useRef } from "react";

/**
 * Keyboard shortcuts. Keys are written like "mod+k", "c", "?" or a
 * sequence "g t" (press g, then t within a second). Single keys are ignored
 * while typing in a field; "mod+" combos work everywhere.
 */
export type Hotkeys = Record<string, (event: KeyboardEvent) => void>;

const isTyping = (target: EventTarget | null) => {
  if (!(target instanceof HTMLElement)) return false;
  return target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName);
};

export const useHotkeys = (hotkeys: Hotkeys, enabled = true) => {
  const latest = useRef(hotkeys);
  useEffect(() => {
    latest.current = hotkeys;
  });

  useEffect(() => {
    if (!enabled) return;
    let pending: string | null = null;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.isComposing) return;
      const key = event.key.toLowerCase();
      const mod = event.metaKey || event.ctrlKey;
      const map = latest.current;

      if (mod) {
        const handler = map[`mod+${key}`];
        if (handler) {
          event.preventDefault();
          handler(event);
        }
        return;
      }
      if (event.altKey || isTyping(event.target) || document.querySelector("[role=dialog]")) return;

      if (pending) {
        const handler = map[`${pending} ${key}`];
        pending = null;
        clearTimeout(timer);
        if (handler) {
          event.preventDefault();
          handler(event);
          return;
        }
      }
      if (Object.keys(map).some((combo) => combo.startsWith(`${key} `))) {
        pending = key;
        timer = setTimeout(() => (pending = null), 1000);
        return;
      }
      const handler = map[event.key] ?? map[key];
      if (handler) {
        event.preventDefault();
        handler(event);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      clearTimeout(timer);
    };
  }, [enabled]);
};
