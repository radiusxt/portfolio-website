"use client";

import { usePathname } from "next/navigation";
import { type ReactElement, type ReactNode, useEffect, useState } from "react";
import { Flex, Spinner } from "@once-ui-system/core";
import { routes } from "@/resources";
import NotFound from "@/app/not-found";

export function RouteGuard({ children }: { children: ReactNode }): ReactElement {
  const pathname = usePathname();
  const [isRouteEnabled, setIsRouteEnabled] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkRouteEnabled = () => {
      if (!pathname) {
        return false;
      }

      if (pathname in routes) {
        return routes[pathname as keyof typeof routes];
      }

      const dynamicRoutes = ["/work"] as const;
      for (const route of dynamicRoutes) {
        if (pathname?.startsWith(route) && routes[route]) {
          return true;
        }
      }

      return false;
    };

    setIsRouteEnabled(checkRouteEnabled());
    setLoading(false);
  }, [pathname]);

  if (loading) {
    return (
      <Flex fillWidth paddingY="128" horizontal="center">
        <Spinner />
      </Flex>
    );
  }

  if (!isRouteEnabled) {
    return <NotFound />;
  }

  return <>{children}</>;
};
