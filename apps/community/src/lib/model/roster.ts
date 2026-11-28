import type { Gathering } from "./bulletin";
import type { Department } from "./departments";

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

export const rosterKey = (department: Department, gathering: Gathering) => department + "/" + gathering.id;
export type RosterStatus = "Published" | "Draft" | "Needs review" | "Not scheduled";
