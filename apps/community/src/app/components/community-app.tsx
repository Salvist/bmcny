"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, Suspense, useContext, useEffect, useState, type ReactNode } from "react";
import { bulletin, compare, emptyDemo, restoreDemo, type Demo, type Gathering } from "../../lib/model/bulletin";
import { assignments, directory, scheduleData, switchMember } from "../../lib/model/scheduling";
import { Detail } from "./detail";
import { Dialog } from "./detail-dialog";
import type { Provider } from "./account";
import { Icon, type IconName } from "./icons";
import { ServingLinks } from "../serving/components/serving-navigation";

const tabs = {
  week: "Home",
  services: "Services",
  events: "Events",
  profile: "Profile",
  schedule: "My Schedule",
  serving: "Serving",
} as const;
type Tab = keyof typeof tabs;
const storageKey = "bmcny-community-v1";
type ServiceView = "services" | "events";
const serviceViewKey = "bmcny-community-service-view";
const routes: Partial<Record<string, Tab>> = { "/": "week", "/services": "services", "/events": "events", "/profile": "profile", "/schedule": "schedule", "/serving": "serving" };


type CommunityState = ReturnType<typeof scheduleData> & {
  data: ReturnType<typeof bulletin> | undefined;
  demo: Demo;
  provider?: Provider;
  personalShifts: Gathering[];
  scheduleItems: Gathering[];
  day: string;
  setDay: (value: string) => void;
  signIn: (value?: Provider) => void;
  change: (update: (demo: Demo) => Demo, requireStorage?: boolean) => boolean;
  preview: () => void;
  setItem: (item: Gathering, action?: "rsvp") => void;
};

const CommunityContext = createContext<CommunityState | null>(null);

export function useCommunity() {
  const community = useContext(CommunityContext);
  if (!community) throw new Error("Community views must be rendered inside CommunityApp");
  return community;
}

export function BulletinLoading() {
  return <p className="loading" role="status">Opening the bulletin…</p>;
}

export default function CommunityApp({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const tab = routes[pathname] ?? (pathname.startsWith("/serving/") ? "serving" : undefined);
  const currentServiceView = tab === "events" || tab === "services" ? tab : undefined;
  const [previousPath, setPreviousPath] = useState(pathname);
  const [memberDemo, setDemo] = useState<Demo>(emptyDemo);
  const [provider, setProvider] = useState<Provider>();
  const signedIn = !!provider;
  const demo = signedIn ? memberDemo : emptyDemo();
  const [data, setData] = useState<ReturnType<typeof bulletin>>();
  const [lastServiceView, setLastServiceView] = useState<ServiceView>("services");
  const [selection, setSelection] = useState<{ item: Gathering; action?: "rsvp" }>();
  const item = selection?.item;
  function setItem(item: Gathering, action?: "rsvp") {
    setSelection({ item, action });
  }
  const [tools, setTools] = useState(false);
  const [navigationOpen, setNavigationOpen] = useState(false);
  const [reset, setReset] = useState(false);
  const [day, setDay] = useState("");
  if (pathname !== previousPath) {
    setPreviousPath(pathname);
    setNavigationOpen(false);
    setSelection(undefined);
    setTools(false);
    if (currentServiceView) setLastServiceView(currentServiceView);
  }

  useEffect(() => {
    const refresh = () => setData(bulletin(new Date()));
    function restore() {
      try {
        setDemo(restoreDemo(JSON.parse(localStorage.getItem(storageKey) ?? "null")));
      } catch {
        setDemo(emptyDemo());
      }
    }
    const frame = requestAnimationFrame(() => {
      try {
        const session = sessionStorage.getItem("community-preview-provider");
        if (session === "Google" || session === "Apple") setProvider(session);
      } catch { /* The preview remains available in memory. */ }
      try {
        const saved = localStorage.getItem(serviceViewKey);
        if (saved === "events" || saved === "services") setLastServiceView(saved);
      } catch { /* Use Services for the first visit. */ }
      restore();
      refresh();
    });
    const timer = setInterval(refresh, 60000);
    window.addEventListener("storage", restore);
    return () => {
      cancelAnimationFrame(frame);
      clearInterval(timer);
      window.removeEventListener("storage", restore);
    };
  }, []);

  useEffect(() => {
    if (!currentServiceView) return;
    try { localStorage.setItem(serviceViewKey, currentServiceView); } catch { /* Keep selection in memory. */ }
  }, [currentServiceView]);

  useEffect(() => {
    if (!navigationOpen) return;
    const mobile = window.matchMedia("(max-width: 760px)");
    const closeOnDesktop = () => {
      if (!mobile.matches) setNavigationOpen(false);
    };
    mobile.addEventListener("change", closeOnDesktop);
    closeOnDesktop();
    return () => mobile.removeEventListener("change", closeOnDesktop);
  }, [navigationOpen]);

  function signIn(value?: Provider) {
    setProvider(value);
    try {
      if (value) sessionStorage.setItem("community-preview-provider", value);
      else sessionStorage.removeItem("community-preview-provider");
    } catch { /* Keep the preview available in memory. */ }
  }
  function change(update: (demo: Demo) => Demo, requireStorage = false) {
    const next = update(memberDemo);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      if (requireStorage) return false;
    }
    setDemo(next);
    return true;
  }
  const preview = () => {
    setReset(false);
    setTools(true);
  };
  if (!tab) return children;
  const { rosters, gatherings }: ReturnType<typeof scheduleData> = data
    ? scheduleData(data, demo.scheduling)
    : { rosters: {}, gatherings: [] };
  const personalShifts = data
    ? assignments(rosters, demo.scheduling.member).filter(i => i.date >= data.today)
    : [];
  const opened = item?.kind === "Assignment" ? personalShifts.find(d => d.id === item.id) : item;
  const schedule = new Map<string, Gathering>();
  for (const i of [
    ...Object.values(demo.registrations).map((r) => r.item),
    ...(demo.volunteer ? personalShifts : []),
  ])
    schedule.set(i.id, i);
  const scheduleItems = [...schedule.values()].sort(compare);
  const section = tab === "events" ? "services" : tab;
  const pageTitle = tabs[section];
  const profileCurrent = tab === "profile" ? "page" : undefined;
  function navigation(onNavigate?: () => void) {
    const link = (key: Tab, icon: IconName, href: string) => (
      <Link href={href} onNavigate={onNavigate} aria-current={section === key ? "page" : undefined}>
        <Icon name={icon} /><span>{tabs[key]}</span>
      </Link>
    );
    return <nav aria-label="Main navigation">
      {link("week", "home", "/")}
      {link("services", "services", "/" + (currentServiceView ?? lastServiceView))}
      {signedIn && link("schedule", "events", "/schedule")}
      {signedIn && (demo.scheduling.leader ? (
        <details className="serving-menu" key={pathname} open={section === "serving"}>
          <summary><Icon name="schedule" />Serving<Icon name="chevron" size={16} /></summary>
          <div className="serving-menu-links">
            <Suspense fallback={null}><ServingLinks onNavigate={onNavigate} /></Suspense>
          </div>
        </details>
      ) : link("serving", "schedule", "/serving"))}
      {!onNavigate && link("profile", "person", "/profile")}
    </nav>;
  }
  return (
    <CommunityContext.Provider value={{
      data, demo, provider, rosters, gatherings, personalShifts, scheduleItems,
      day, setDay, signIn, change, preview, setItem,
    }}>
      <div className="app">
        <aside className="rail">
          <Link className="brand" href="/">
            <span className="brandmark">
              <Icon name="week" size={25} />
            </span>
            <span>
              BMCNY<small>Community</small>
            </span>
          </Link>
          {navigation()}
          <div className="rail-bottom">
            <small>
              Bethany Miracle Center
              <br />
              New York
            </small>
          </div>
        </aside>
        <main className="content">
          <header className="masthead">
            <span>
              <button
                className="navigation-trigger"
                aria-label="Open navigation"
                aria-haspopup="dialog"
                aria-expanded={navigationOpen}
                onClick={event => {
                  event.currentTarget.focus();
                  setNavigationOpen(true);
                }}
              >
                <Icon name="menu" size={24} />
              </button>
              <img className="masthead-logo" src="/logo-mark.png" alt="" />
              <h1>{pageTitle}</h1>
            </span>
            <span className="local">
              <i /> New York, NY
            </span>
            <Link className="masthead-profile" href="/profile" aria-label="Profile" aria-current={profileCurrent}>
              <Icon name="person" size={24} />
            </Link>
          </header>
          {children}
        </main>
        {navigationOpen && (
          <Dialog className="navigation-drawer" title="Main navigation" onClose={() => setNavigationOpen(false)}>
            <h2>Menu</h2>
            {navigation(() => setNavigationOpen(false))}
          </Dialog>
        )}
        {opened && (
          <Detail
            key={opened.id}
            item={opened}
            startRsvp={selection?.action === "rsvp"}
            roster={opened.rosterId ? rosters[opened.rosterId] : undefined}
            demo={demo}
            change={change}
            signedIn={signedIn}
            onSignIn={signIn}
            onClose={() => setSelection(undefined)}
          />
        )}
        {tools && (
          <Dialog title="Preview settings" onClose={() => setTools(false)}>
            <span className="eyebrow">Prototype</span>
            <h2>Preview settings</h2>
            <p>Choose a view to explore the bulletin.</p>
            <form onSubmit={e => {
              e.preventDefault();
              const value = String(new FormData(e.currentTarget).get("persona"));
              change(s => value === "visitor" ? { ...switchMember(s, "alex", false), volunteer: false } :
                switchMember(s, value === "leader" ? "jo" : value, value === "leader"));
              setDay("");
              setTools(false);
              router.push(value === "visitor" ? "/schedule" : "/serving");
            }}>
              <label>Preview as<select name="persona" defaultValue={!demo.volunteer ? "visitor" : demo.scheduling.leader ? "leader" : demo.scheduling.member}>
                <option value="visitor">Visitor</option>
                {Object.entries(directory).map(([id, name]) => <option key={id} value={id}>{name} · Volunteer</option>)}
                <option value="leader">Jo Park · Department leader</option>
              </select></label>
              <button className="primary">Open schedule</button>
            </form>
            <hr />
            {reset ? (
              <>
                <p>
                  Clear this browser’s demo schedule, RSVPs, and availability?
                </p>
                <button
                  className="secondary"
                  onClick={() => {
                    change(emptyDemo);
                    setTools(false);
                    setDay("");
                    router.push("/");
                  }}
                >
                  Confirm reset
                </button>
              </>
            ) : (
              <button className="text-btn" onClick={() => setReset(true)}>
                <Icon name="reset" size={16} /> Reset demo
              </button>
            )}
          </Dialog>
        )}
      </div>
    </CommunityContext.Provider>
  );
}
