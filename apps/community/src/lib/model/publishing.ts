import { time, type Demo, type Gathering, type Status } from "./bulletin";
import type { Department } from "./departments";
import { rosterKey, type Roster, type RosterStatus } from "./roster";
import { directory } from "./state";

export function rosterStatus(department: Department, gathering: Gathering, published: Record<string, Roster>, demo: Demo): RosterStatus {
  const key = rosterKey(department, gathering);
  const roster = demo.scheduling.drafts[key] ?? published[key];
  if (!roster?.duties.length) return "Not scheduled";
  if (warnings(roster, published, demo).length) return "Needs review";
  return demo.scheduling.drafts[key] ? "Draft" : "Published";
}

export function warnings(roster: Roster, published: Record<string, Roster>, demo: Demo) {
  const key = rosterKey(roster.department, roster.gathering);
  const overlapping = Object.values({ ...published, [key]: roster }).filter(other =>
    other.gathering.date === roster.gathering.date && other.meetingTime < roster.finishTime && roster.meetingTime < other.finishTime,
  );
  const messages = new Set<string>();
  for (const duty of roster.duties) {
    const unavailable = duty.member === demo.scheduling.member ? demo.unavailable : demo.scheduling.accounts[duty.member]?.unavailable;
    if (unavailable?.includes(roster.gathering.date)) messages.add(directory[duty.member] + " marked this date unavailable.");
    for (const other of overlapping) for (const peer of other.duties) {
      if (peer.id !== duty.id && peer.member === duty.member && demo.shifts[peer.id] !== "Declined") {
        messages.add(directory[duty.member] + " · " + duty.role + " overlaps " + other.department + " / " + peer.role + " (" + time(other.meetingTime) + "–" + time(other.finishTime) + ").");
      }
    }
  }
  return [...messages];
}
export function publish(demo: Demo, roster: Roster, published: Record<string, Roster>, acknowledged: boolean): Demo {
  if (warnings(roster, published, demo).length && !acknowledged) return demo;
  const key = rosterKey(roster.department, roster.gathering);
  const shifts: Record<string, Status> = { ...demo.shifts };
  const previous = published[key];
  const timesChanged = previous?.meetingTime !== roster.meetingTime || previous?.finishTime !== roster.finishTime;
  for (const duty of roster.duties) {
    const old = previous?.duties.find(d => d.id === duty.id);
    if (timesChanged || !old || old.member !== duty.member || old.role !== duty.role) delete shifts[duty.id];
  }
  const drafts = { ...demo.scheduling.drafts };
  delete drafts[key];
  return { ...demo, shifts, scheduling: { ...demo.scheduling, published: { ...demo.scheduling.published, [key]: roster }, drafts } };
}
