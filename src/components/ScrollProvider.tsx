"use client";

import { type ReactNode, useEffect, useState } from "react";
import { ReactLenis } from "lenis/react";

// syncTouch stops Safari's own touch scrolling, which also removes pull-to-refresh. A gesture that
// starts at the top of the page by pulling down is handed back to Safari for its whole duration
let gesture: "undecided" | "native" | "lenis" = "undecided";

function allowPullToRefresh({ deltaY, event }: { deltaY: number; event: WheelEvent | TouchEvent }) {
  if (event.type === "touchstart") {
    gesture = "undecided";
  } else if (event.type === "touchmove" && gesture === "undecided" && deltaY !== 0) {
    // A negative deltaY means the finger is moving down, i.e. scrolling up
    gesture = window.scrollY <= 0 && deltaY < 0 ? "native" : "lenis";
  }

  // Returning false leaves the event to the browser
  return !(event.type.startsWith("touch") && gesture === "native");
}

export function ScrollProvider({ children }: { children: ReactNode }) {
  // iOS Safari positions sticky elements off the main thread during native touch scrolling, so
  // the stacked work cards jitter against GSAP. Letting Lenis drive touch scrolling on iOS keeps
  // scroll and animation in sync, as wheel scrolling already is on desktop
  const [syncTouch, setSyncTouch] = useState(false);

  useEffect(() => {
    // iPadOS reports a desktop Mac user agent, so also check for touch support
    const isIOS =
      /iPhone|iPad|iPod/.test(navigator.userAgent) ||
      (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
    setSyncTouch(isIOS);
  }, []);

  return (
    <ReactLenis
      root
      options={{
        lerp: 0.05,
        duration: 1,
        syncTouch,
        syncTouchLerp: 0.05,
        virtualScroll: allowPullToRefresh,
      }}
    >
      {children}
    </ReactLenis>
  );
}
