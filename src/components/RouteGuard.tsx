"use client";

import { usePathname } from "next/navigation";
import { routes } from "@/app/resources";
import { resolvePublicPath } from "@/i18n/paths";
import NotFound from "@/app/[locale]/not-found";

interface RouteGuardProps {
  children: React.ReactNode;
}

// Pages can be switched off in resources/config.js (`routes`, keyed by Spanish path).
// Unknown paths are left to the pages, whose notFound() answers with a real 404 status.
const checkRouteEnabled = (pathname: string | null) => {
  if (!pathname) return true;

  // "/en/services/websites" -> "/servicios/websites"
  const internal = resolvePublicPath(pathname).internal.replace(/^\/[^/]+/, "") || "/";

  if (internal in routes) {
    return routes[internal as keyof typeof routes];
  }

  const sections = ["/blog", "/trabajos", "/servicios", "/sobre-mi"] as const;
  const section = sections.find((route) => internal.startsWith(`${route}/`));
  return section ? routes[section] : true;
};

const RouteGuard: React.FC<RouteGuardProps> = ({ children }) => {
  const pathname = usePathname();
  // Derived synchronously so public pages are server-rendered (no spinner until hydration)
  const isRouteEnabled = checkRouteEnabled(pathname);

  if (!isRouteEnabled) {
    return <NotFound />;
  }

  return <>{children}</>;
};

export { RouteGuard };
