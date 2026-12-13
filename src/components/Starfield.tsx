"use client";

import { useEffect, useRef } from "react";
import { Flex } from "@once-ui-system/core";
import type { StarfieldMessage } from "./Starfield.worker";
import styles from "./Starfield.module.scss";

interface StarfieldProps {
  count?: number;
  speed?: number;
  multi?: boolean;
}

/* Starfield Background */
export function Starfield({ count = 600, speed = 150, multi }: StarfieldProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;

    if (!container) {
      return;
    }

    const canvas = document.createElement("canvas");
    canvas.className = styles.canvas;
    container.append(canvas);

    const offscreen = canvas.transferControlToOffscreen();
    const worker = new Worker(new URL("./Starfield.worker.ts", import.meta.url));
    let resizeTimeout: ReturnType<typeof setTimeout>;

    const size = () => {
      const rect = canvas.getBoundingClientRect();

      return {
        width: rect.width,
        height: rect.height,
        dpr: window.devicePixelRatio || 1,
      };
    };

    worker.postMessage(
      {
        type: "init",
        canvas: offscreen,
        count,
        speed,
        multi,
        reduceMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
        ...size(),
      } satisfies StarfieldMessage, [offscreen],
    );

    const handleResize = () => {
      clearTimeout(resizeTimeout);

      // Resizing can happen at most once every 250ms
      resizeTimeout = setTimeout(() => {
        worker.postMessage({ type: "resize", ...size() } satisfies StarfieldMessage);
      }, 250);
    };

    // Reset lastTime when the tab regains visibility so the next tick
    // computes dt from "now", not from a stale pre-hidden timestamp.
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        worker.postMessage({ type: "visible" } satisfies StarfieldMessage);
      }
    };

    window.addEventListener("resize", handleResize);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      clearTimeout(resizeTimeout);
      window.removeEventListener("resize", handleResize);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      worker.terminate();
      canvas.remove();
    };
  }, [count, speed, multi]);

  return <Flex ref={containerRef} fill aria-hidden />;
}
