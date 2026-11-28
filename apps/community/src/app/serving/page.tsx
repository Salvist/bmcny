"use client";

import { emptyState, primaryButton, secondaryButton, sectionHeader, sectionTitle, servingHeader, supportingText, switchGroup, switchOption, textButton } from "@/app/components/page-styles";
import { useState } from "react";
import { useCommunity } from "@/app/components/community-app";
import { Icon } from "@/app/components/icons";
import { label, Rows } from "@/app/components/rows";
import { dateLabel } from "@/lib/model/bulletin";
import { MonthCalendar } from "./components/month-calendar";
import { agendaDate, calendarEntry } from "./components/serving-styles";
import { ServingShell } from "./components/serving-shell";

export default function ServingPage() {
  return (
    <ServingShell>
      <MyServing />
    </ServingShell>
  );
}

function assignmentCount(count: number) {
  return count + (count === 1 ? " assignment" : " assignments");
}

function Assignments({ today }: { today: string }) {
  const { demo, personalShifts, setItem } = useCommunity();
  const [view, setView] = useState<"list" | "calendar">("list");
  const [selectedDate, setSelectedDate] = useState<string>();
  const lastDate = personalShifts.at(-1)?.date ?? today;
  const requestedDate = selectedDate ?? today;
  const selectedMonth = requestedDate.slice(0, 7);
  const date = selectedMonth < today.slice(0, 7) || selectedMonth > lastDate.slice(0, 7) ? today : requestedDate;
  const visible = view === "list" ? personalShifts : personalShifts.filter(shift => shift.date === date);

  return (
    <section className="my-7 [&_small]:mt-[5px] [&_small]:text-muted">
      <div className={servingHeader}>
        <h2 className={sectionTitle}>Assignments</h2>
      </div>
      <div className={switchGroup} role="group" aria-label="Assignment view">
        <button className={switchOption} aria-pressed={view === "list"} onClick={() => setView("list")}>List</button>
        <button className={switchOption} aria-pressed={view === "calendar"} onClick={() => setView("calendar")}>Calendar</button>
      </div>
      {view === "calendar" && <>
        <MonthCalendar date={date} today={today} entries={personalShifts} onSelect={setSelectedDate}
          describeDay={assignmentCount}
          renderDay={entries => entries.length > 0 && <>
            {entries.map(shift => <span className={calendarEntry + " mobile:hidden"} key={shift.id} aria-hidden="true">{shift.title}</span>)}
            <span className={calendarEntry + " hidden self-center text-center mobile:block mobile:min-w-[22px]"} aria-hidden="true">{entries.length}</span>
          </>}
        />
        <h3 className={agendaDate} aria-live="polite">
          {dateLabel(date, { weekday: "long", month: "long", day: "numeric" })}
        </h3>
      </>}
      {visible.length ? (
        <Rows items={visible} demo={demo} open={setItem} />
      ) : view === "calendar" ? (
        <p className="mt-1.5 mb-4">No assignments on this day.</p>
      ) : (
        <div className={emptyState}>
          <Icon name="schedule" size={30} />
          <h3>No upcoming assignments</h3>
          <p className={supportingText}>Published rosters for your departments show up here.</p>
        </div>
      )}
    </section>
  );
}

function MyServing() {
  const {
    data, demo, personalShifts,
    day, setDay, change, preview, setItem,
  } = useCommunity();
  if (!data) return null;

  if (!demo.volunteer) {
    return (
      <div className={emptyState}>
        <Icon name="schedule" size={30} />
        <h3>Serving is for volunteers</h3>
        <p className={supportingText}>Assignments and availability appear here when you serve at the church.</p>
        <button className={secondaryButton} onClick={preview}>Explore volunteer scheduling</button>
      </div>
    );
  }

  return (
    <>
      <Assignments key={demo.scheduling.member} today={data.today} />
      <section className="mt-7 rounded-[10px] border border-rule bg-[#f2f4ec] px-6 py-5 mobile:p-4">
        <div className={sectionHeader}>
          <h2 className={sectionTitle}>Availability</h2>
        </div>
        <p className={supportingText}>Mark dates when you’re unavailable to serve.</p>
        <form
          className="flex flex-wrap items-end gap-[9px]"
          onSubmit={(e) => {
            e.preventDefault();
            const date = new FormData(e.currentTarget).get("unavailableDate");
            if (typeof date !== "string" || !date) return;
            change((s) => ({
              ...s,
              unavailable: [...new Set([...s.unavailable, date])].sort(),
            }));
            setDay("");
          }}
        >
          <label>
            Unavailable date
            <input
              type="date"
              name="unavailableDate"
              required
              min={data.today}
              value={day}
              onInput={(e) => setDay(e.currentTarget.value)}
            />
          </label>
          <button className={primaryButton}>Add date</button>
        </form>
        {demo.unavailable.map((d) => (
          <div className="mt-[15px] border-t border-rule pt-3" key={d}>
            <div className="flex justify-between">
              <strong>
                {dateLabel(d, {
                  weekday: "short",
                  month: "long",
                  day: "numeric",
                  year: "numeric",
                })}
              </strong>
              <button
                className={textButton}
                onClick={() =>
                  change((s) => ({
                    ...s,
                    unavailable: s.unavailable.filter((v) => v !== d),
                  }))
                }
              >
                Remove
              </button>
            </div>
            {personalShifts
              .filter((i) => i.date === d)
              .map((i) => (
                <button className="flex items-center gap-[7px] py-2.5 text-left text-green" key={i.id} onClick={() => setItem(i)}>
                  Assignment conflict · {i.title} ·{" "}
                  {label(i, demo) === "Coverage requested" ? "Coverage requested" : "Request coverage"}{" "}
                  <Icon name="arrow" size={14} />
                </button>
              ))}
          </div>
        ))}
      </section>
    </>
  );
}
