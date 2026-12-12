"use client";

import { usePathname, useRouter } from "next/navigation";
import {
  type ReactNode,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState
} from "react";
import { useLenis } from "lenis/react";

interface NavigationContextValue {
  exiting: boolean;
  navigate: (href: string) => void;
}

const NavigationContext = createContext<NavigationContextValue | null>(null);

export function NavigationProvider({ children }: { children: ReactNode }) {
  const [exiting, setExiting] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const lenis = useLenis();

  const navigate = useCallback((href: string) => {
    // Halt glide, without stop() clipping the page's overflow
    lenis?.reset();
    setExiting(true);

    // Swallow wheel events until they pause, so inertia can't follow on transition
    const release = () => window.removeEventListener("wheel", swallow, { capture: true });
    let timer = setTimeout(release, 150);

    const swallow = (event: WheelEvent) => {
      event.preventDefault();
      event.stopImmediatePropagation();
      clearTimeout(timer);
      timer = setTimeout(release, 150);
    };

    window.addEventListener("wheel", swallow, { capture: true, passive: false });

    setTimeout(() => {
      lenis?.scrollTo(0, { immediate: true });
      router.push(href);
    }, 200);
  }, [router, lenis]);

  // Reset fade and scroll once the route changes and new page mounts
  // biome-ignore lint/correctness/useExhaustiveDependencies: Runs on route change so pathname is trigger
  useEffect(() => {
    setExiting(false);
    lenis?.scrollTo(0, { immediate: true });
  }, [pathname]);

  return (
    <NavigationContext.Provider value={{ exiting, navigate }}>
      {children}
    </NavigationContext.Provider>
  );
}

export function useNavigation() {
  const context = useContext(NavigationContext);

  if (!context) {
    throw new Error("useNavigation must be used within NavigationProvider");
  }
  
  return context;
}
