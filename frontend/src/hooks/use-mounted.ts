"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/** True after hydration; use to render client-only values (theme, time). */
export const useMounted = () =>
  useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
