"use client";

import type { ReactNode } from "react";
import { ReactLenis } from "lenis/react";

interface OverScrollProps {
  deltaY: number;
  event: WheelEvent | TouchEvent;
}

let native: boolean | undefined;

/* Restores scroll to refresh functionality */
function OverScroll({ deltaY, event }: OverScrollProps) {
  if (event.type === "touchstart") {
    native = undefined;
  } else if (event.type === "touchmove" && native === undefined && deltaY !== 0) {
    const atTop = window.scrollY <= 0;
    const atBottom =
      window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1;

    native = (atTop && deltaY < 0) || (atBottom && deltaY > 0);
  }

  // Returning false leaves the event to the browser
  return !(event.type.startsWith("touch") && native);
}

/* Lenis Smooth Scrolling (compatible with GSAP and mobile devices) */
export function ScrollProvider({ children }: { children: ReactNode }) {
  return (
    <ReactLenis
      root
      options={{
        lerp: 0.05,
        duration: 1,
        syncTouch: true,
        syncTouchLerp: 0.06,
        touchInertiaExponent: 1.8,
        virtualScroll: OverScroll,
      }}
    >
      {children}
    </ReactLenis>
  );
}
