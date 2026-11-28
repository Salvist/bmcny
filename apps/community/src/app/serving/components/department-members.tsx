"use client";

import { actions, secondaryButton } from "@/app/components/page-styles";
import { useCommunity } from "@/app/components/community-app";
import { servingField, servingLabel } from "./serving-styles";
import { directory, type Department } from "@/lib/model/scheduling";

export function DepartmentMembers({ department }: { department: Department }) {
  const { demo, change } = useCommunity();
  const members = demo.scheduling.members[department] ?? [];
  const available = Object.keys(directory).filter((m) => !members.includes(m));
  return (
    <>
      <h3 className="mb-2">Department members ({members.length})</h3>
      <p className="mt-1.5 mb-4">{members.map((m) => directory[m]).join(", ") || "No members yet."}</p>
      {available.length > 0 && (
        <form className={actions} onSubmit={(e) => {
          e.preventDefault();
          const member = String(new FormData(e.currentTarget).get("member"));
          change((s) => ({
            ...s,
            scheduling: {
              ...s.scheduling,
              members: {
                ...s.scheduling.members,
                [department]: [...new Set([...(s.scheduling.members[department] ?? []), member])],
              },
            },
          }));
        }}>
          <label className={servingLabel}>
            Sample directory
            <select className={servingField} name="member">{available.map((m) => <option key={m} value={m}>{directory[m]}</option>)}</select>
          </label>
          <button className={secondaryButton}>Add member</button>
        </form>
      )}
    </>
  );
}
