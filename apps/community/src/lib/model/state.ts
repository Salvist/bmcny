import type { Demo } from "./bulletin";
import { departments, type Department } from "./departments";
import { rosterKey, type Roster } from "./roster";

export const directory: Record<string, string> = {
  alex: "Alex Morgan", maya: "Maya Chen", sam: "Sam Rivera", jo: "Jo Park",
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
