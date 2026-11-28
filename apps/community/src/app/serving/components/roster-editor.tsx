"use client";

import { useState } from "react";
import type { Change } from "@/app/components/detail";
import type { Demo } from "@/app/model/bulletin";
import { directory, publish, rosterKey, warnings, type Duty, type Roster } from "@/app/model/scheduling";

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
    <form className="roster-editor" onSubmit={(e) => {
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
      <fieldset>
        <legend>Crew details</legend>
        <div className="roster-fields">
          <label>Meeting time (ET)<input required type="time" value={Number.isFinite(meetingTime) ? clockValue(meetingTime) : ""} onChange={(e) => edit({ meetingTime: minutes(e.currentTarget.value) })} /></label>
          <label>Finish time (ET)<input required type="time" value={Number.isFinite(finishTime) ? clockValue(finishTime) : ""} onChange={(e) => edit({ finishTime: minutes(e.currentTarget.value) })} /></label>
        </div>
        <label>Crew note (optional)<textarea rows={4} value={crewNote} onChange={(e) => edit({ crewNote: e.currentTarget.value })} /></label>
      </fieldset>
      {duties.map((d, index) => {
        const live = published[key]?.duties.find((old) => old.id === d.id && old.member === d.member);
        return (
          <fieldset key={d.id}>
            <legend>Assignment {index + 1}</legend>
            <div className="roster-fields">
              <label>Volunteer<select value={d.member} onChange={(e) => patch(d.id, { member: e.target.value })}>{volunteers.map((m) => <option key={m} value={m}>{directory[m]}</option>)}</select></label>
              <label>Role<input required value={d.role} onChange={(e) => patch(d.id, { role: e.target.value })} /></label>
            </div>
            <div className="actions">
              <span>{live ? "Published" + (demo.shifts[d.id] === "Coverage requested" ? " · Coverage requested" : "") : "Unpublished assignment"}</span>
              <button type="button" className="text-btn" onClick={() => edit({ duties: duties.filter((old) => old.id !== d.id) })}>Remove assignment</button>
            </div>
          </fieldset>
        );
      })}
      <button type="button" className="secondary" disabled={!volunteers.length} onClick={() => edit({ duties: [...duties, {
        id: crypto.randomUUID(), member: volunteers[0], role: "",
      }] })}>Add assignment</button>
      {alerts.length > 0 && (
        <div className="roster-warning">
          <strong>Scheduling warnings</strong>
          <ul>{alerts.map((a) => <li key={a}>{a}</li>)}</ul>
          <label><input type="checkbox" checked={ack === signature} onChange={(e) => setAck(e.target.checked ? signature : "")} /> I reviewed these warnings and want to publish.</label>
        </div>
      )}
      <div className="actions">
        <button className="secondary" value="draft">Save draft</button>
        <button className="primary" value="publish" disabled={alerts.length > 0 && ack !== signature}>Publish roster</button>
      </div>
      {message && <p role="status">{message}</p>}
    </form>
  );
}
