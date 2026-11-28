"use client";

import { servingField, servingLabel } from "./serving-styles";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { departmentFrom, departments, type Department } from "@/lib/model/scheduling";

export const useDepartment = () => departmentFrom(useSearchParams().get("department"));

export function DepartmentPicker({ department }: { department: Department }) {
  const router = useRouter();
  const pathname = usePathname();
  return (
    <label className={servingLabel}>
      Department
      <select className={servingField} value={department} onChange={(e) => {
        const params = new URLSearchParams(window.location.search);
        params.set("department", e.target.value);
        router.replace(pathname + "?" + params, { scroll: false });
      }}>
        {departments.map((d) => (
          <option key={d}>{d}</option>
        ))}
      </select>
    </label>
  );
}
