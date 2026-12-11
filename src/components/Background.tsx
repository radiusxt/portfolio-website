"use client";

import { useEffect, useState } from "react";
import { Flex, Particle } from "@once-ui-system/core";
import { Starfield } from "@/components";

/* Site background fades in after Preloader.tsx finishes */
export function Background() {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    setVisible(true);
  }, []);

  const fade = {
    opacity: visible ? 1 : 0,
    transition: `opacity 2500ms ease-in-out`,
  };

  return (
    <Flex>
      {/* Starfield Animation */}
      <Flex position="fixed" zIndex={0} pointerEvents="none" style={{ inset: 0, ...fade }}>
        <Starfield />
      </Flex>
      {/* Particle Animation */}
      <Flex
        position="fixed"
        zIndex={0}
        pointerEvents="none"
        style={{ inset: 0, ...fade }}
        s={{ hide: true }}
      >
        <Particle speed={1.5} density={60} size="1" color="neutral-on-background-strong" />
      </Flex>
    </Flex>
  );
}
