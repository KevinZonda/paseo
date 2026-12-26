import { createContext, useContext, useLayoutEffect, useRef, type RefObject } from "react";
import type { SharedValue } from "react-native-reanimated";
import { useStableEvent } from "@/hooks/use-stable-event";

// Separate scopes: only header controls shed their own fills, never pills in the transcript.
export const HeaderPillProgress = createContext<SharedValue<number> | null>(null);
export const HeaderScrollProgress = createContext<SharedValue<number> | null>(null);

const COLLAPSE_DISTANCE = 40;

export function headerIslandProgress(offsetY: number): number {
  return Math.min(1, Math.max(0, offsetY / COLLAPSE_DISTANCE));
}

export function useHeaderScroll(active: boolean, metrics: RefObject<{ offsetY: number }>) {
  const progress = useContext(HeaderScrollProgress);
  const last = useRef<number | null>(null);
  const publish = useStableEvent(() => {
    if (!progress || !active) return;
    const next = headerIslandProgress(metrics.current.offsetY);
    if (next === last.current) return;
    last.current = next;
    progress.set(next);
  });

  // Retained streams can regain focus without another scroll or layout event.
  useLayoutEffect(() => {
    if (!progress || !active) return;
    publish();
    return () => {
      last.current = null;
      progress.set(0);
    };
  }, [active, progress, publish]);
  return publish;
}
