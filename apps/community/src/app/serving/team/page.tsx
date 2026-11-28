"use client";

import { sectionTitle, servingHeader } from "@/app/components/page-styles";
import { Suspense } from "react";
import { BulletinLoading } from "@/app/components/community-app";
import { DepartmentMembers } from "../components/department-members";
import { DepartmentPicker, useDepartment } from "../components/department-picker";
import { ServingShell } from "../components/serving-shell";

function Team() {
  const department = useDepartment();
  return (
    <section className="my-7">
      <div className={servingHeader}>
        <h2 className={sectionTitle}>Team</h2>
        <DepartmentPicker department={department} />
      </div>
      <DepartmentMembers department={department} />
    </section>
  );
}

export default function TeamPage() {
  return (
    <ServingShell leaderOnly>
      <Suspense fallback={<BulletinLoading />}>
        <Team />
      </Suspense>
    </ServingShell>
  );
}
