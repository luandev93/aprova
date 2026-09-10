"use client";

import { useEffect, useRef } from "react";
import { useAuth } from "@/components/auth-provider";
import { sendStudyHeartbeat } from "@/lib/student-api";

// Counting pauses after this long without any interaction, so leaving the
// tab open unattended doesn't inflate "tempo de estudo".
const IDLE_THRESHOLD_MS = 2 * 60 * 1000;
const TICK_MS = 5 * 1000;
const FLUSH_MS = 30 * 1000;

const INTERACTION_EVENTS = ["mousemove", "mousedown", "keydown", "touchstart", "scroll", "wheel"] as const;

/**
 * Silently tracks active study time: counts only while the tab is visible
 * and the student has interacted (mouse/keyboard/touch/scroll) within
 * IDLE_THRESHOLD_MS, flushing the accumulated chunk to the backend every
 * FLUSH_MS. Renders nothing — mount once in the root layout (outside any
 * per-page component tree) so it survives client-side navigation instead of
 * losing its accumulator on every route change.
 */
export function StudyTimeTracker() {
  const { user } = useAuth();
  const lastInteractionRef = useRef(0);
  const accumulatedRef = useRef(0);

  useEffect(() => {
    if (!user) return;
    lastInteractionRef.current = Date.now();

    function markInteraction() {
      lastInteractionRef.current = Date.now();
    }
    for (const event of INTERACTION_EVENTS) {
      window.addEventListener(event, markInteraction, { passive: true });
    }

    const tick = window.setInterval(() => {
      const active = document.visibilityState === "visible" && Date.now() - lastInteractionRef.current < IDLE_THRESHOLD_MS;
      if (active) accumulatedRef.current += TICK_MS / 1000;
    }, TICK_MS);

    const flush = window.setInterval(() => {
      const seconds = Math.floor(accumulatedRef.current);
      if (seconds < 1) return;
      accumulatedRef.current -= seconds;
      // Best-effort: a failed heartbeat just loses that chunk. Nothing
      // user-facing depends on this succeeding.
      sendStudyHeartbeat(seconds).catch(() => undefined);
    }, FLUSH_MS);

    return () => {
      for (const event of INTERACTION_EVENTS) {
        window.removeEventListener(event, markInteraction);
      }
      window.clearInterval(tick);
      window.clearInterval(flush);
    };
  }, [user]);

  return null;
}
