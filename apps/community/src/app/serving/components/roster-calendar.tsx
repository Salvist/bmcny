import Link from "next/link";
import { useLayoutEffect, useRef, type KeyboardEvent } from "react";
import { dateLabel, type Gathering } from "@/app/model/bulletin";
import { Icon } from "@/app/components/icons";

const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const offsets: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
const isoDay = (day: Date) => day.toISOString().slice(0, 10);

export function RosterCalendar({ date, today, gatherings, firstMonth, lastMonth, onSelect, editorHref }: {
  date: string; today: string; gatherings: Gathering[]; firstMonth: string; lastMonth: string;
  onSelect: (date: string) => void;
  editorHref: (gathering: Gathering) => string;
}) {
  const month = date.slice(0, 7);
  const start = new Date(month + "-01T12:00:00Z");
  const end = new Date(start);
  end.setUTCMonth(end.getUTCMonth() + 1, 0);
  const byDate = new Map<string, Gathering[]>();
  for (const gathering of gatherings) {
    const group = byDate.get(gathering.date);
    if (group) group.push(gathering);
    else byDate.set(gathering.date, [gathering]);
  }
  const selectedButton = useRef<HTMLButtonElement>(null);
  const focusAfterMove = useRef(false);
  useLayoutEffect(() => {
    if (focusAfterMove.current) selectedButton.current?.focus();
    focusAfterMove.current = false;
  }, [date]);

  function moveMonth(amount: number) {
    const next = new Date(start);
    next.setUTCMonth(next.getUTCMonth() + amount);
    const firstDay = isoDay(next);
    onSelect(gatherings.find(g => g.date.startsWith(firstDay.slice(0, 7)))?.date ?? firstDay);
  }
  function moveDay(event: KeyboardEvent<HTMLButtonElement>, day: string) {
    const offset = offsets[event.key];
    if (!offset) return;
    event.preventDefault();
    const next = new Date(day + "T12:00:00Z");
    next.setUTCDate(next.getUTCDate() + offset);
    const target = isoDay(next);
    if (target.slice(0, 7) < firstMonth || target.slice(0, 7) > lastMonth) return;
    focusAfterMove.current = true;
    onSelect(target);
  }
  return <section className="roster-calendar" aria-labelledby="roster-month">
    <div className="calendar-toolbar">
      <h3 id="roster-month" aria-live="polite">{dateLabel(date, { month: "long", year: "numeric" })}</h3>
      <div>
        <button onClick={() => onSelect(today)}>Today</button>
        <button aria-label="Previous month" disabled={month === firstMonth} onClick={() => moveMonth(-1)}><Icon name="chevron" size={16} /></button>
        <button aria-label="Next month" disabled={month === lastMonth} onClick={() => moveMonth(1)}><Icon name="chevron" size={16} /></button>
      </div>
    </div>
    <div className="calendar-days">
      {weekdays.map(label => <span className="calendar-weekday" aria-hidden="true" key={label}>{label}</span>)}
      {Array.from({ length: end.getUTCDate() }, (_, index) => {
        const number = index + 1;
        const day = month + "-" + String(number).padStart(2, "0");
        return <div className="calendar-cell" key={day}
          style={index === 0 ? { gridColumnStart: start.getUTCDay() + 1 } : undefined}>
          <button className="calendar-number" ref={day === date ? selectedButton : undefined}
            tabIndex={day === date ? 0 : -1} aria-pressed={day === date} aria-current={day === today ? "date" : undefined}
            aria-label={dateLabel(day, { dateStyle: "full" })}
            onKeyDown={event => moveDay(event, day)} onClick={() => onSelect(day)}>{number}</button>
          {byDate.get(day)?.map(gathering => (
            <Link key={gathering.id} href={editorHref(gathering)}>{gathering.title}</Link>
          ))}
        </div>;
      })}
    </div>
  </section>;
}
