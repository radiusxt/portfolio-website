"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import { Flex, RevealFx } from "@once-ui-system/core";

interface RevealProps {
  children: ReactNode;
  direction?: "row" | "column";
}

/* Scroll-triggered RevealFx */
export function Reveal({ children, direction }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [triggered, setTriggered] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setTriggered(true);
        observer.disconnect();
      }
    }, { threshold: 0.15 });

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <Flex ref={ref} fillWidth>
      <RevealFx
        translateY="16"
        horizontal="center"
        direction={direction}
        trigger={triggered}
        // Delayed indefinitely until triggered
        delay={99999}
      >
        {children}
      </RevealFx>
    </Flex>
  );
}
