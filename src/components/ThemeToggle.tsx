"use client";

import { useEffect, useState } from "react";
import { Button, useTheme } from "@once-ui-system/core";

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [currentTheme, setCurrentTheme] = useState("dark");

  // Also runs on mount, so it picks up the theme set before hydration
  // biome-ignore lint/correctness/useExhaustiveDependencies: Re-reads data-theme on theme change
  useEffect(() =>
    setCurrentTheme(document.documentElement.getAttribute("data-theme") || "light"), [theme]
  );

  const icon = currentTheme === "dark" ? "dark" : "light";
  const nextTheme = currentTheme === "light" ? "dark" : "light";

  return (
    <Button
      prefixIcon={icon}
      variant="ghost"
      size="xl"
      onClick={() => setTheme(nextTheme)}
      aria-label={`Switch to ${nextTheme} mode.`}
    />
  );
}
