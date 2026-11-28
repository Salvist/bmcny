import { compare, serviceOccurrences, time, type Demo, type Gathering, type Status } from "./bulletin";
import type { bulletin } from "./bulletin";

export const directory: Record<string, string> = {
  alex: "Alex Morgan", maya: "Maya Chen", sam: "Sam Rivera", jo: "Jo Park",
};
export const departments = [
  "PAW and AVL", "User and Floor Manager", "Content", "Youth and Kids", "Multimedia", "Online",
] as const;
export type Department = typeof departments[number];
export type Duty = {
  id: string; member: string; role: string;
  initial?: "Pending" | "Confirmed";
};
export type Roster = {
  department: Department;
  gathering: Gathering;
  meetingTime: number;
  finishTime: number;
  crewNote: string;
  duties: Duty[];
};
type Personal = Pick<Demo, "profile" | "preferences" | "saved" | "registrations" | "unavailable">;
export type Scheduling = {
  member: string; leader: boolean; members: Record<Department, string[]>;
  published: Record<string, Roster>; drafts: Record<string, Roster>; accounts: Record<string, Personal>;
};
export function initialScheduling(): Scheduling {
  return {
    member: "alex", leader: false, members: {
      "PAW and AVL": ["alex", "maya", "sam"],
      "User and Floor Manager": ["jo"],
      Content: [],
      "Youth and Kids": [],
      Multimedia: [],
      Online: ["alex", "jo"],
    }, published: {}, drafts: {}, accounts: {},
  };
}
const legacyDepartments: Record<string, Department> = {
  Music: "PAW and AVL",
  "Online Meetings": "Online",
};
function asDepartment(name: string): Department | undefined {
  return (departments as readonly string[]).includes(name) ? name as Department : legacyDepartments[name];
}
export function normalizeScheduling(saved: Scheduling | undefined): Scheduling {
  const fresh = initialScheduling();
  if (!saved?.members) return fresh;
  const members = { ...fresh.members };
  const replaced = new Set<Department>();
  for (const department of departments) {
    const list = saved.members[department];
    if (Array.isArray(list)) {
      members[department] = list;
      replaced.add(department);
    }
  }
  for (const [name, list] of Object.entries(saved.members)) {
    const department = legacyDepartments[name];
    if (department && !replaced.has(department) && Array.isArray(list)) members[department] = list;
  }
  function migrate(records: Record<string, Roster> | undefined) {
    const next: Record<string, Roster> = {};
    for (const roster of Object.values(records ?? {})) {
      const department = roster?.gathering ? asDepartment(roster.department) : undefined;
      if (!department || !Number.isInteger(roster.meetingTime) || !Number.isInteger(roster.finishTime) || typeof roster.crewNote !== "string") continue;
      const migrated = { ...roster, department };
      next[rosterKey(department, roster.gathering)] = migrated;
    }
    return next;
  }
  return {
    ...fresh, ...saved, members,
    published: migrate(saved.published), drafts: migrate(saved.drafts), accounts: saved.accounts ?? {},
  };
}
export function switchMember(demo: Demo, member: string, leader: boolean): Demo {
  const s = demo.scheduling;
  const { profile, preferences, saved, registrations, unavailable } = demo;
  const accounts = { ...s.accounts, [s.member]: { profile, preferences, saved, registrations, unavailable } };
  const personal = accounts[member] ?? {
    profile: { name: directory[member], email: member + "@example.com", phone: "", photo: "" },
    preferences: { gatherings: false, rsvps: false, assignments: false }, saved: {}, registrations: {}, unavailable: [],
  };
  delete accounts[member];
  return { ...demo, ...personal, volunteer: true, scheduling: { ...s, member, leader, accounts } };
}
export const rosterKey = (department: Department, gathering: Gathering) => department + "/" + gathering.id;
export type RosterStatus = "Published" | "Draft" | "Needs review" | "Not scheduled";
export const departmentFrom = (value: string | null): Department =>
  (departments as readonly string[]).includes(value ?? "") ? value as Department : departments[0];
export function rosterStatus(department: Department, gathering: Gathering, published: Record<string, Roster>, demo: Demo): RosterStatus {
  const key = rosterKey(department, gathering);
  const roster = demo.scheduling.drafts[key] ?? published[key];
  if (!roster?.duties.length) return "Not scheduled";
  if (warnings(roster, published, demo).length) return "Needs review";
  return demo.scheduling.drafts[key] ? "Draft" : "Published";
}
export function scheduleData(data: ReturnType<typeof bulletin>, state: Scheduling) {
  const services = serviceOccurrences(data.today, 14);
  const choices = new Map(services.map(g => [g.id, g]));
  const rosters: Record<string, Roster> = {};
  function seed(roster: Roster) {
    rosters[rosterKey(roster.department, roster.gathering)] = roster;
  }
  for (const gathering of services.filter(g => g.id === "worship-" + g.date)) {
    const week = Math.round((Date.parse(gathering.date) - Date.UTC(2026, 10, 29)) / 604800000);
    seed({
      department: "PAW and AVL", gathering, meetingTime: 1035, finishTime: 1155,
      crewNote: "Meet on stage for sound check.",
      duties: [
        { id: "keys-" + gathering.id, member: week % 2 === 0 ? "alex" : "sam", role: "Keyboard" },
        { id: "vocals-" + gathering.id, member: "maya", role: "Vocals" },
      ],
    });
  }
  for (const gathering of services.filter(g => g.id === "online-" + g.date)) {
    seed({
      department: "Online", gathering, meetingTime: 585, finishTime: 675,
      crewNote: "Open the Zoom room and check the host audio before worship.",
      duties: [{ id: "zoom-" + gathering.id, member: "alex", role: "Zoom operator" }],
    });
  }
  for (const [key, roster] of Object.entries(state.published)) {
    rosters[key] = { ...roster, gathering: choices.get(roster.gathering.id) ?? roster.gathering };
  }
  for (const { gathering } of [...Object.values(state.published), ...Object.values(state.drafts)]) {
    if (gathering.date >= data.today && !choices.has(gathering.id)) choices.set(gathering.id, gathering);
  }
  return { rosters, gatherings: [...choices.values()].sort(compare) };
}
export function assignments(rosters: Record<string, Roster>, member: string): Gathering[] {
  return Object.values(rosters).flatMap(({ department, gathering, duties, meetingTime, finishTime, crewNote }) => duties.filter(d => d.member === member).map(d => ({
    ...gathering, kind: "Assignment" as const, category: department, audience: department,
    title: d.role, gatheringTitle: gathering.title, rosterId: rosterKey(department, gathering),
    id: d.id, arrival: meetingTime, finish: finishTime, text: crewNote, initial: d.initial,
  }))).sort(compare);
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
