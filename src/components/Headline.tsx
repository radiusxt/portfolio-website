"use client";

import gsap from "gsap";
import { Fragment, useEffect, useRef } from "react";
import { Column, Heading } from "@once-ui-system/core";
import { home } from "@/resources";
import styles from "./Headline.module.scss";

const segmenter = new Intl.Segmenter();

/* Splits text into words of letters */
function Letters({ text }: { text: string }) {
  return Array.from(text.matchAll(/\S+/g), ({ 0: word, index: start }) =>
    <Fragment key={start}>
      {start > 0 && " "}
      <Heading as="span" className={styles.word} aria-hidden>
        {Array.from(segmenter.segment(word), ({ segment, index }) =>
          <Heading
            as="span"
            key={index}
            className={styles.char}
            variant="display-default-xl"
            data-char
            style={{ lineHeight: "1.3", letterSpacing: "-1px" }}
          >
            {segment}
          </Heading>
        )}
      </Heading>
    </Fragment>
  );
}

/* Headline Element on Home Page */
export function Headline() {
  const rootRef = useRef<HTMLDivElement>(null);
  const phrases = String(home.headline).split(". ");

  useEffect(() => {
    const root = rootRef.current;

    if (!root) {
      return;
    }

    // Reduced motion: letters appear instantly
    const speed = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 1;
    const rise = { yPercent: 0, duration: 1 * speed, stagger: 0.025 * speed, ease: "power4.out" };
    const lettersOf = (el: Element) => el.querySelectorAll("[data-char]");

    const ctx = gsap.context(() => {
      const lines = gsap.utils.toArray<HTMLElement>("[data-line]", root);
      const intro = gsap.timeline({ delay: 1 });

      gsap.set(lettersOf(root), { yPercent: 100 });
      gsap.set(root, { visibility: "visible" });

      lines.forEach((line, i) => {
        intro.to(lettersOf(line), rise, i === 0 ? 0 : "-=0.5");
      });
    }, root);

    return () => ctx?.revert();
  }, []);

  return (
    <Column className={styles.pending} ref={rootRef} fillWidth horizontal="center">
      {phrases.map((phrase, index) =>
        <Heading
          as="h1"
          key={phrase}
          variant="display-default-xl"
          data-line
          aria-label={`${phrase}${index === 0 ? "." : ""}`}
          style={{ lineHeight: "1.3", letterSpacing: "-1px" }}
        >
          <Letters text={`${phrase}${index === 0 ? "." : ""}`} />
        </Heading>
      )}
    </Column>
  );
}
