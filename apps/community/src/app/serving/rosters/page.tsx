"use client";

import { Suspense, useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { BulletinLoading, useCommunity } from "@/app/components/community-app";
import { dateLabel, type Gathering } from "@/lib/model/bulletin";
import { MonthCalendar } from "../components/month-calendar";
import { DepartmentPicker, useDepartment } from "../components/department-picker";
import { RosterOverview } from "../components/roster-overview";
import { ServingShell } from "../components/serving-shell";

function Rosters() {
  const department = useDepartment();
  const params = useSearchParams();
  const { data, gatherings } = useCommunity();
  const today = data!.today;
  const firstMonth = today.slice(0, 7);
  const lastMonth = (gatherings.at(-1)?.date ?? today).slice(0, 7);
  const requested = params.get("date") ?? "";
  const parsed = new Date(requested + "T12:00:00Z");
  const valid = !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === requested
    && requested.slice(0, 7) >= firstMonth && requested.slice(0, 7) <= lastMonth;
  const date = valid ? requested : gatherings.find(g => g.date >= today)?.date ?? today;
  const view = params.get("view") === "list" ? "list" : "calendar";
  const query = new URLSearchParams({ department, date, view }).toString();
  useEffect(() => {
    if (window.location.search !== "?" + query) window.history.replaceState(null, "", "?" + query);
  }, [query]);
  function select(nextDate: string, nextView = view) {
    window.history.replaceState(null, "", "?" + new URLSearchParams({ department, date: nextDate, view: nextView }));
  }
  const visible = view === "calendar" ? gatherings.filter(g => g.date === date) : gatherings;
  function editorHref(gathering: Gathering) {
    const params = new URLSearchParams({ department, date: view === "calendar" ? gathering.date : date, view, gathering: gathering.id });
    return "/serving/rosters/edit?" + params;
  }
  return (
    <section className="serving-section">
      <div className="section-head">
        <h2>Rosters</h2>
        <DepartmentPicker department={department} />
      </div>
      <div className="service-switch" role="group" aria-label="Roster view">
        <button aria-pressed={view === "calendar"} onClick={() => select(date, "calendar")}>Calendar</button>
        <button aria-pressed={view === "list"} onClick={() => select(date, "list")}>List</button>
      </div>
      {view === "calendar" && <>
        <MonthCalendar date={date} today={today} entries={gatherings} onSelect={select}
          renderDay={entries => entries.map(gathering => (
            <Link key={gathering.id} href={editorHref(gathering)}>{gathering.title}</Link>
          ))}
        />
        <h3 className="agenda-date">{dateLabel(date, { weekday: "long", month: "long", day: "numeric" })}</h3>
      </>}
      {visible.length ? <RosterOverview department={department} gatherings={visible} editorHref={editorHref} />
        : <p>{view === "calendar" ? "No gatherings on this day." : "No upcoming gatherings."}</p>}
    </section>
  );
}

export default function RostersPage() {
  return (
    <ServingShell leaderOnly>
      <Suspense fallback={<BulletinLoading />}>
        <Rosters />
      </Suspense>
    </ServingShell>
  );
}
