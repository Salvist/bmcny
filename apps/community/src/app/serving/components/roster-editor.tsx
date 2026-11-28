"use client";

import { actions, primaryButton, secondaryButton, textButton } from "@/app/components/page-styles";
import { useState } from "react";
import type { Change } from "@/app/components/detail";
import type { Demo } from "@/lib/model/bulletin";
import { servingField, servingLabel } from "./serving-styles";
import { directory, publish, rosterKey, warnings, type Duty, type Roster } from "@/lib/model/scheduling";

const disabledButton = " disabled:cursor-default disabled:opacity-50";
const fieldset = "grid min-w-0 w-full gap-3 rounded-lg border border-rule p-4";
const fieldGrid = "grid grid-cols-[repeat(auto-fit,minmax(min(210px,100%),1fr))] gap-3";

const clockValue = (minute: number) => [Math.floor(minute / 60), minute % 60].map((v) => String(v).padStart(2, "0")).join(":");
function minutes(value: string) {
  if (!value) return NaN;
  const [hours, mins] = value.split(":").map(Number);
  return hours * 60 + mins;
}

export function RosterEditor({ roster, published, demo, change }: {
  roster: Roster; published: Record<string, Roster>; demo: Demo; change: Change;
}) {
  const key = rosterKey(roster.department, roster.gathering);
  const [current, setCurrent] = useState(roster);
  const [ack, setAck] = useState("");
  const [message, setMessage] = useState("");
  const { duties, meetingTime, finishTime, crewNote } = current;
  const alerts = warnings(current, published, demo);
  const signature = JSON.stringify([current, alerts]);
  const { leader, member, members: departmentMembers } = demo.scheduling;
  const members = new Set(departmentMembers[roster.department]);
  if (leader) members.add(member);
  const volunteers = [...members];
  function edit(fields: Partial<Pick<Roster, "duties" | "meetingTime" | "finishTime" | "crewNote">>) {
    setCurrent(before => ({ ...before, ...fields }));
    setAck("");
    setMessage("");
  }
  function patch(id: string, fields: Partial<Duty>) {
    edit({ duties: duties.map((d) => d.id === id ? { ...d, ...fields } : d) });
  }
  return (
    <form className="grid justify-items-start gap-3.5" onSubmit={(e) => {
      e.preventDefault();
      if (!Number.isFinite(meetingTime) || !Number.isFinite(finishTime) || finishTime <= meetingTime) {
        setMessage("Enter a meeting time and a finish time later than the meeting time.");
        return;
      }
      if (duties.some((d) => !d.role.trim())) {
        setMessage("Enter a role for every assignment.");
        return;
      }
      const cleaned = { ...current, crewNote: crewNote.trim(), duties: duties.map((d) => ({ ...d, role: d.role.trim() })) };
      const submit = (e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
      if (submit?.value === "publish") {
        if (alerts.length && ack !== signature) return;
        change((s) => publish(s, cleaned, published, ack === signature));
        setMessage("Roster published. Volunteers can now see their assignments.");
        setAck("");
      } else {
        change((s) => ({ ...s, scheduling: { ...s.scheduling, drafts: { ...s.scheduling.drafts, [key]: cleaned } } }));
        setMessage("Draft saved. Volunteers see the last published roster.");
      }
    }}>
      <fieldset className={fieldset}>
        <legend className="px-1.5">Crew details</legend>
        <div className={fieldGrid}>
          <label className={servingLabel}>Meeting time (ET)<input className={servingField} required type="time" value={Number.isFinite(meetingTime) ? clockValue(meetingTime) : ""} onChange={(e) => edit({ meetingTime: minutes(e.currentTarget.value) })} /></label>
          <label className={servingLabel}>Finish time (ET)<input className={servingField} required type="time" value={Number.isFinite(finishTime) ? clockValue(finishTime) : ""} onChange={(e) => edit({ finishTime: minutes(e.currentTarget.value) })} /></label>
        </div>
        <label className={servingLabel}>Crew note (optional)<textarea className={servingField + " resize-y"} rows={4} value={crewNote} onChange={(e) => edit({ crewNote: e.currentTarget.value })} /></label>
      </fieldset>
      {duties.map((d, index) => {
        const live = published[key]?.duties.find((old) => old.id === d.id && old.member === d.member);
        return (
          <fieldset className={fieldset} key={d.id}>
            <legend className="px-1.5">Assignment {index + 1}</legend>
            <div className={fieldGrid}>
              <label className={servingLabel}>Volunteer<select className={servingField} value={d.member} onChange={(e) => patch(d.id, { member: e.target.value })}>{volunteers.map((m) => <option key={m} value={m}>{directory[m]}</option>)}</select></label>
              <label className={servingLabel}>Role<input className={servingField} required value={d.role} onChange={(e) => patch(d.id, { role: e.target.value })} /></label>
            </div>
            <div className={actions}>
              <span>{live ? "Published" + (demo.shifts[d.id] === "Coverage requested" ? " · Coverage requested" : "") : "Unpublished assignment"}</span>
              <button type="button" className={textButton} onClick={() => edit({ duties: duties.filter((old) => old.id !== d.id) })}>Remove assignment</button>
            </div>
          </fieldset>
        );
      })}
      <button type="button" className={secondaryButton + disabledButton} disabled={!volunteers.length} onClick={() => edit({ duties: [...duties, {
        id: crypto.randomUUID(), member: volunteers[0], role: "",
      }] })}>Add assignment</button>
      {alerts.length > 0 && (
        <div className="rounded-md bg-[#fff2d8] p-3.5">
          <strong>Scheduling warnings</strong>
          <ul>{alerts.map((a) => <li key={a}>{a}</li>)}</ul>
          <label className="block text-[14px]"><input className={servingField} type="checkbox" checked={ack === signature} onChange={(e) => setAck(e.target.checked ? signature : "")} /> I reviewed these warnings and want to publish.</label>
        </div>
      )}
      <div className={actions}>
        <button className={secondaryButton} value="draft">Save draft</button>
        <button className={primaryButton + disabledButton} value="publish" disabled={alerts.length > 0 && ack !== signature}>Publish roster</button>
      </div>
      {message && <p role="status">{message}</p>}
    </form>
  );
}
