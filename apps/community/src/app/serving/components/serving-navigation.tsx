"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";

const destinations = [
  { href: "/serving", label: "My serving" },
  { href: "/serving/rosters", label: "Rosters" },
  { href: "/serving/team", label: "Team" },
] as const;

export function ServingLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const department = useSearchParams().get("department");
  const query = department ? "?department=" + encodeURIComponent(department) : "";
  return destinations.map(({ href, label }) => {
    const current = pathname === href ? "page"
      : href !== "/serving" && pathname.startsWith(href + "/") ? "location" : undefined;
    return <Link key={href} href={href + query} aria-current={current} onNavigate={onNavigate}>{label}</Link>;
  });
}

