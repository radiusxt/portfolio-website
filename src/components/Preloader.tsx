"use client";

import { usePathname } from "next/navigation";
import { type ReactNode, useEffect, useState } from "react";
import { Flex } from "@once-ui-system/core";
import { routes } from "@/resources";
import NotFound from "@/app/not-found";

interface PreloaderProps {
  children: ReactNode;
  pages: string[];
}

type RouteStatus = "enabled" | "disabled" | "missing";

/* Missing when no page exists at the path, else on or off */
function getRouteStatus(pathname: string, pages: string[]): RouteStatus {
  if (!pages.includes(pathname)) {
    return "missing";
  }

  const section: `/${string}` = `/${pathname.split("/")[1]}`;
  return routes[section] ? "enabled" : "disabled";
}

/* Holds the header, page and footer behind a progress bar on first load */
export function Preloader({ children, pages }: PreloaderProps): ReactNode {
  const pathname = usePathname();
  const status = getRouteStatus(pathname, pages);
  const [progress, setProgress] = useState(0);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (loaded) {
      return;
    }

    // Disabled and missing routes skip the bar
    if (status !== "enabled") {
      setLoaded(true);
      return;
    }

    let frame = 0;
    let fade: ReturnType<typeof setTimeout> | undefined;
    const start = performance.now();

    const tick = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - start) / 3000));
      // Sets progress bar movement and slowdown
      setProgress((1 - (1 - t) ** 3) * 100);

      if (t < 1) {
        frame = requestAnimationFrame(tick);
      } else {
        fade = setTimeout(() => setLoaded(true), 300);
      }
    };

    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(fade);
    };
  }, [loaded, status]);

  if (status === "disabled") {
    return <NotFound />;
  }

  if (!loaded && status === "missing") {
    return null;
  }

  if (!loaded) {
    return (
      <Flex
        fillWidth
        flex={1}
        zIndex={0}
        horizontal="center"
        vertical="center"
        paddingX="24"
        style={{
          opacity: progress < 100 ? 1 : 0,
          transition: `opacity 300ms ease-out`,
        }}
      >
        <Flex
          fillWidth
          overflow="hidden"
          maxWidth="40vw"
          height="4"
          background="neutral-medium"
          border="neutral-alpha-weak"
          radius="full"
          role="progressbar"
          aria-label="Loading"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progress)}
          s={{ style: { bottom: "8vh" }}}
        >
          <Flex
            fillHeight
            width={`${progress}%`}
            solid="brand-strong"
            radius="full"
          />
        </Flex>
      </Flex>
    );
  }

  return <>{children}</>;
}
