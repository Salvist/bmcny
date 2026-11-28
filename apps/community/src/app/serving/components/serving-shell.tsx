"use client";

import { secondaryButton, toolbar } from "@/app/components/page-styles";
import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { BulletinLoading, useCommunity } from "@/app/components/community-app";
import { ProfileSignIn } from "@/app/components/profile-sign-in";
import { directory } from "@/lib/model/scheduling";

export function ServingShell({ leaderOnly = false, children }: { leaderOnly?: boolean; children: ReactNode }) {
  const { data, demo, provider, signIn, preview } = useCommunity();
  const router = useRouter();
  const blocked = leaderOnly && !!data && !!provider && !demo.scheduling.leader;
  useEffect(() => {
    if (blocked) router.replace("/serving");
  }, [blocked, router]);
  if (!data) return <BulletinLoading />;
  if (!provider) return <ProfileSignIn onContinue={signIn} />;
  if (blocked) return <BulletinLoading />;
  const persona = demo.volunteer
    ? (demo.scheduling.leader ? "Department leader" : directory[demo.scheduling.member]) + " · Switch view"
    : "Explore volunteer scheduling";
  return (
    <>
      {demo.volunteer && <div className={toolbar}>
        <button className={secondaryButton} onClick={preview}>{persona}</button>
      </div>}
      {children}
    </>
  );
}
