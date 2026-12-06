"use client";

import gsap from "gsap";
import { Fragment, useEffect, useRef } from "react";
import { Column, Heading } from "@once-ui-system/core";
import { home } from "@/resources";
import styles from "./Headline.module.scss";

const segmenter = new Intl.Segmenter();

/* Splits text into words of letters, keeping emoji and accented letters whole */
function Letters({ text }: { text: string }) {
  // Keys are each word's and letter's position in the text: unique and stable for static copy
  return Array.from(text.matchAll(/\S+/g), ({ 0: word, index: start }) =>
    <Fragment key={start}>
      {start > 0 && " "}
      <Heading
        as="span"
        className={styles.word}
        variant="display-default-xl"
        aria-hidden
        style={{ lineHeight: "1.3", letterSpacing: "-1.2px" }}
      >
        {Array.from(segmenter.segment(word), ({ segment, index }) => (
          <Heading
            key={index}
            as="span"
            variant="display-default-xl"
            className={styles.char}
            style={{ lineHeight: "1.3", letterSpacing: "-1.2px" }}
            data-char
          >
            {segment}
          </Heading>
        ))}
      </Heading>
    </Fragment>
  );
}

/* Home headline, rising in one letter and one line at a time */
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

      gsap.set(lettersOf(root), { yPercent: 120 });
      gsap.set(root, { visibility: "visible" });

      // Each line starts 0.3s before the previous one finishes
      const intro = gsap.timeline({ delay: 0.3 });
      lines.forEach((line, i) => {
        intro.to(lettersOf(line), rise, i === 0 ? 0 : "-=0.25");
      });
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <Column ref={rootRef} fillWidth horizontal="center" className={styles.pending}>
      {phrases.map((phrase, index) =>
        <Heading
          key={phrase}
          variant="display-default-xl"
          aria-label={`${phrase}${index === 0 ? "." : ""}`}
          data-line
          style={{ lineHeight: "1.3", letterSpacing: "-1.2px" }}
        >
          <Letters text={`${phrase}${index === 0 ? "." : ""}`} />
        </Heading>
      )}
    </Column>
  );
}
