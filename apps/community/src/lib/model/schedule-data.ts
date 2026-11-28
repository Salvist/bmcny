import { compare, serviceOccurrences, type bulletin, type Gathering } from "./bulletin";
import { rosterKey, type Roster } from "./roster";
import type { Scheduling } from "./state";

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
