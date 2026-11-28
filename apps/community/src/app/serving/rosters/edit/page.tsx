"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { BulletinLoading, useCommunity } from "@/app/components/community-app";
import { dateLabel, time } from "@/lib/model/bulletin";
import { departmentFrom, rosterKey } from "@/lib/model/scheduling";
import { RosterEditor } from "../../components/roster-editor";
import { ServingShell } from "../../components/serving-shell";

function EditRoster() {
  const params = useSearchParams();
  const department = departmentFrom(params.get("department"));
  const { demo, change, rosters, gatherings } = useCommunity();
  const gathering = gatherings.find((g) => g.id === params.get("gathering"));
  const returnParams = new URLSearchParams(params);
  returnParams.delete("gathering");
  returnParams.set("department", department);
  const back = "/serving/rosters?" + returnParams;
  if (!gathering) {
    return (
      <div className="empty">
        <h3>Gathering not found</h3>
        <Link className="text-btn" href={back}>Back to rosters</Link>
      </div>
    );
  }
  const key = rosterKey(department, gathering);
  const saved = demo.scheduling.drafts[key] ?? rosters[key];
  const roster = saved ? { ...saved, gathering } : {
    department,
    gathering,
    meetingTime: Math.max(0, gathering.minutes - 15),
    finishTime: Math.min(1439, gathering.minutes + 60),
    crewNote: "",
    duties: [],
  };
  return (
    <section className="serving-section">
      <Link className="text-btn" href={back}>Back to rosters</Link>
      <h2>{gathering.title}</h2>
      <p className="meta">{department} · {dateLabel(gathering.date, { weekday: "short", month: "short", day: "numeric" })} · {time(gathering.minutes)} ET</p>
      {demo.scheduling.drafts[key] && <p className="tag">Saved draft</p>}
      <RosterEditor key={key} roster={roster} demo={demo} published={rosters} change={change} />
    </section>
  );
}

export default function EditRosterPage() {
  return (
    <ServingShell leaderOnly>
      <Suspense fallback={<BulletinLoading />}>
        <EditRoster />
      </Suspense>
    </ServingShell>
  );
}
