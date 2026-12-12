"use client";

import gsap from "gsap";
import { useEffect, useState } from "react";
import { Button, Column, Heading, Media, RevealFx, Row } from "@once-ui-system/core";
import { Loading, SpotlightBorder } from "@/components";
import { about, person, social } from "@/resources";

/* Cycles through greetings, swapping text while it's flipped out of view */
function Greeting() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const el = document.getElementById("greeting");

    if (!el || about.greetings.length <= 1) {
      return;
    }

    const TRANSITION = 0.5;
    const HOLD = 5 - 2 * TRANSITION;
    const tl = gsap.timeline({ repeat: -1, delay: HOLD + 1, repeatDelay: HOLD });

    tl.to(el, {
      scaleY: 0.05,
      opacity: 0,
      duration: TRANSITION,
      ease: "power2.in",
      transformOrigin: "bottom",
      onComplete: () => setIndex((i) => (i + 1) % about.greetings.length),
    }).to(el, {
      scaleY: 1,
      opacity: 1,
      duration: TRANSITION,
      ease: "power2.out",
      transformOrigin: "top",
    });

    return () => {
      tl.kill();
    };
  }, []);

  return (
    <Heading id="greeting" variant="display-default-xl">
      {about.greetings[index]}
    </Heading>
  );
}

/* Introduction */
export function Introduction() {
  return (
    <Row
      id={about.title}
      fill
      center
      gap="8"
      style={{ letterSpacing: "0px", scrollMarginTop: "16rem" }}
      s={{
        direction: "column-reverse",
        style: { width: "95vw", textAlign: "center", paddingBlock: "16rem" },
      }}
    >
      {/* Intro Text & Links */}
      <RevealFx translateY="16" fillWidth horizontal="center">
        <Column fill gap="32">
          <Row s={{ hide: true }}>
            <Greeting />
          </Row>
          <Heading as="h2" variant="display-default-l">
            {about.kicker}
          </Heading>
          <Heading
            as="p"
            variant="body-default-xl"
            wrap="balance"
            style={{ whiteSpace: "pre-line", lineHeight: "1.5" }}
          >
            {about.intro}
          </Heading>
          {social.length > 0 &&
            <Row data-border="rounded" gap="16" s={{ horizontal: "center" }}>
              {social.map((item) =>
                <Button
                  key={item.name}
                  href={item.link}
                  prefixIcon={item.icon}
                  label={item.name}
                  size="l"
                  weight="default"
                  variant="tertiary"
                />
              )}
            </Row>
          }
        </Column>
      </RevealFx>
      {/* Profile Image */}
      <RevealFx translateY="16" fillWidth horizontal="center">
        <Column fill paddingY="24">
          <SpotlightBorder
            primary="success-on-background-weak"
            secondary="accent-on-background-weak"
            spread={125}
            falloff={300}
          >
            <Loading
              fallback={
                <Media src="" aspectRatio="4/5" radius="xl-8" loading />
              }
            >
              <Media
                src={person.image}
                alt={person.name}
                aspectRatio="4/5"
                radius="xl-8"
                priority
              />
            </Loading>
          </SpotlightBorder>
        </Column>
      </RevealFx>
    </Row>
  );
}
