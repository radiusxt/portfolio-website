"use client";

import { usePathname } from "next/navigation";
import type { MouseEvent, ReactNode } from "react";
import { useLenis } from "lenis/react";
import { Flex } from "@once-ui-system/core";
import { useNavigation } from "@/components";

interface ScrollProps {
  children: ReactNode;
  target?: string;
  href?: string;
  label?: string;
}

/* Scroll to top of page or target location */
export function Scroll({ children, target, href, label }: ScrollProps) {
  const pathname = usePathname();
  const lenis = useLenis();
  const { navigate } = useNavigation();

  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    const isModifiedClick =
      e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey;

    if (isModifiedClick) {
      return;
    }

    const samePage = !href || href === pathname;

    if (samePage && target) {
      e.preventDefault();
      lenis?.scrollTo(`#${target}`);
      return;
    }

    if (!href) {
      return;
    }

    e.preventDefault();

    if (!samePage) {
      navigate(href);
      return;
    }

    lenis?.scrollTo(0);
  };

  return (
    <a
      href={href}
      onClick={handleClick}
      aria-label={label}
      aria-current={href && href === pathname ? "page" : undefined}
    >
      <Flex cursor="pointer">
        {children}
      </Flex>
    </a>
  );
}
