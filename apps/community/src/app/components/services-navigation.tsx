import { switchGroup, switchOption } from "./page-styles";
import Link from "next/link";

const destinations = [
  { path: "services", label: "Services" },
  { path: "events", label: "Events" },
] as const;

export function ServicesNavigation({ active }: { active: "services" | "events" }) {
  return (
    <nav className={switchGroup} aria-label="Services views">
      {destinations.map(({ path, label }) => (
        <Link className={switchOption + " aria-[current=page]:bg-green aria-[current=page]:text-white"} key={path} href={`/${path}`} aria-current={active === path ? "page" : undefined}>
          {label}
        </Link>
      ))}
    </nav>
  );
}
