"use client";

import Link from "next/link";
import { useCommunity } from "@/app/components/community-app";
import { Icon } from "@/app/components/icons";
import { dateBadge, dateBadgeDay, dateBadgeMonth, metaText, row, rowCopy, rows, rowTagLayout, rowTitle } from "@/app/components/page-styles";
import { dateLabel, time, type Gathering } from "@/lib/model/bulletin";
import { rosterKey, rosterStatus, type Department, type RosterStatus } from "@/lib/model/scheduling";

const statusColors: Record<RosterStatus, string> = {
  Draft: "bg-wash text-green",
  Published: "bg-wash text-green",
  "Needs review": "bg-[#fff2d8] text-green",
  "Not scheduled": "border border-rule text-muted",
};

export function RosterOverview({ department, gatherings, editorHref }: {
  department: Department; gatherings: Gathering[]; editorHref: (gathering: Gathering) => string;
}) {
  const { demo, rosters } = useCommunity();
  return (
    <div className={rows}>
      {gatherings.map((g) => {
        const key = rosterKey(department, g);
        const count = (demo.scheduling.drafts[key] ?? rosters[key])?.duties.length ?? 0;
        const status = rosterStatus(department, g, rosters, demo);
        return (
          <Link className={row} key={g.id} href={editorHref(g)}>
            <span className={dateBadge}>
              <small className={dateBadgeMonth + " mt-[5px] text-muted"}>{dateLabel(g.date, { month: "short" })}</small>
              <b className={dateBadgeDay}>{Number(g.date.slice(-2))}</b>
            </span>
            <span className={rowCopy}>
              <strong className={rowTitle}>{g.title}</strong>
              <span className={metaText}>
                {dateLabel(g.date, { weekday: "short" })} · {time(g.minutes)} ET · {count} {count === 1 ? "assignment" : "assignments"}
              </span>
            </span>
            <span className={rowTagLayout + " " + statusColors[status]} data-status={status}>{status}</span>
            <Icon name="chevron" size={15} />
          </Link>
        );
      })}
    </div>
  );
}
