"use client";

import { actions, emptyState, primaryButton, secondaryButton, sectionHeader, sectionTitle, supportingText, toolbar } from "@/app/components/page-styles";
import Link from "next/link";
import { BulletinLoading, useCommunity } from "@/app/components/community-app";
import { Icon } from "@/app/components/icons";
import { ProfileSignIn } from "@/app/components/profile-sign-in";
import { Rows } from "@/app/components/rows";
import { directory } from "@/lib/model/scheduling";

export default function SchedulePage() {
  const { data, demo, provider, scheduleItems, signIn, preview, setItem } = useCommunity();
  if (!data) return <BulletinLoading />;
  if (!provider) return <ProfileSignIn onContinue={signIn} />;

  const attending = scheduleItems.filter(i => i.kind !== "Assignment");
  return (
    <>
      <div className={toolbar}>
        <button className={secondaryButton} onClick={preview}>
          {demo.volunteer
            ? (demo.scheduling.leader ? "Department leader" : directory[demo.scheduling.member]) + " · Switch view"
            : "Explore volunteer scheduling"}
        </button>
      </div>
      <section>
        <div className={sectionHeader}>
          <h2 className={sectionTitle}>Your agenda</h2>
        </div>
        {attending.length ? (
          <Rows items={attending} demo={demo} open={setItem} />
        ) : (
          <div className={emptyState}>
            <Icon name="schedule" size={30} />
            <h3>Your schedule is open</h3>
            <p className={supportingText}>RSVP to an event to see it here.</p>
            <div className={actions}>
              <Link href="/events" className={primaryButton}>
                Browse events
              </Link>
            </div>
          </div>
        )}
      </section>
    </>
  );
}
