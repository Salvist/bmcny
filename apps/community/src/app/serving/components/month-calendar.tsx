import { useId, useLayoutEffect, useRef, type KeyboardEvent, type ReactNode } from "react";
import { dateLabel, type Gathering } from "@/lib/model/bulletin";
import { Icon } from "@/app/components/icons";

const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const offsets: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
const isoDay = (day: Date) => day.toISOString().slice(0, 10);

export function MonthCalendar({ date, today, entries, onSelect, renderDay, describeDay }: {
  date: string;
  today: string;
  entries: Gathering[];
  onSelect: (date: string) => void;
  renderDay: (entries: Gathering[]) => ReactNode;
  describeDay?: (count: number) => string;
}) {
  const headingId = useId();
  const firstMonth = today.slice(0, 7);
  const lastMonth = (entries.at(-1)?.date ?? today).slice(0, 7);
  const month = date.slice(0, 7);
  const start = new Date(month + "-01T12:00:00Z");
  const end = new Date(start);
  end.setUTCMonth(end.getUTCMonth() + 1, 0);
  const byDate = new Map<string, Gathering[]>();
  for (const entry of entries) {
    const group = byDate.get(entry.date);
    if (group) group.push(entry);
    else byDate.set(entry.date, [entry]);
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
    onSelect(entries.find(entry => entry.date.startsWith(firstDay.slice(0, 7)))?.date ?? firstDay);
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
  return <section className="month-calendar" aria-labelledby={headingId}>
    <div className="calendar-toolbar">
      <h3 id={headingId} aria-live="polite">{dateLabel(date, { month: "long", year: "numeric" })}</h3>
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
        const dayEntries = byDate.get(day) ?? [];
        const description = describeDay?.(dayEntries.length);
        const label = dateLabel(day, { dateStyle: "full" });
        return <div className="calendar-cell" key={day}
          style={index === 0 ? { gridColumnStart: start.getUTCDay() + 1 } : undefined}>
          <button className="calendar-number" ref={day === date ? selectedButton : undefined}
            tabIndex={day === date ? 0 : -1} aria-pressed={day === date} aria-current={day === today ? "date" : undefined}
            aria-label={description ? label + ", " + description : label}
            onKeyDown={event => moveDay(event, day)} onClick={() => onSelect(day)}>{number}</button>
          {renderDay(dayEntries)}
        </div>;
      })}
    </div>
  </section>;
}
