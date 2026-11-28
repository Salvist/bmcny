"use client";

import { secondaryButton } from "@/app/components/page-styles";
import { useState } from "react";
import { ProviderMark } from "@/app/components/account";
import { BulletinLoading, useCommunity } from "@/app/components/community-app";
import { Dialog } from "@/app/components/detail-dialog";
import { Icon } from "@/app/components/icons";
import { ProfileSignIn } from "@/app/components/profile-sign-in";
import { sampleAccount, type MemberProfile, type Preferences } from "@/lib/model/bulletin";
import { Avatar } from "./components/avatar";
import { Notifications, ProfileEditor } from "./components/profile-dialogs";

const settingRow = "grid w-full grid-cols-[24px_1fr_auto] items-center gap-[13px] border-b border-rule px-[3px] py-4 text-left hover:bg-wash";
const footerButton = "px-0 py-[5px] underline underline-offset-4";

export default function ProfilePage() {
  const { data, demo, provider, signIn, change, preview } = useCommunity();
  const [panel, setPanel] = useState<"details" | "notifications" | "provider">();
  if (!data) return <BulletinLoading />;
  if (!provider) return <ProfileSignIn onContinue={signIn} />;

  const close = () => setPanel(undefined);
  const saveProfile = (profile: MemberProfile) => change((current) => ({ ...current, profile }), true);
  const savePreferences = (preferences: Preferences) => change((current) => ({ ...current, preferences }), true);

  function signOut() {
    close();
    signIn();
  }

  return (
    <>
      <section className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-6 rounded-xl bg-wash p-[clamp(20px,3vw,36px)] [overflow-wrap:anywhere] mobile:grid-cols-[auto_minmax(0,1fr)] mobile:gap-3.5">
        <Avatar profile={demo.profile} />
        <div><h2 className="text-[clamp(28px,3vw,40px)] leading-[1.1]">{demo.profile.name}</h2><p className="mt-[5px] text-muted">{demo.profile.email}</p></div>
        <button className={secondaryButton + " mobile:col-span-full"} onClick={() => setPanel("details")}>Edit profile</button>
      </section>
      <section className="mt-8">
        <h2 className="mb-3.5 text-[29px]">Account settings</h2>
        <div className="border-t border-rule">
          <button className={settingRow} onClick={() => setPanel("notifications")}><Icon name="bell" />Notifications<Icon name="chevron" size={16} /></button>
          <button className={settingRow} onClick={() => setPanel("provider")}><ProviderMark provider={provider} />Sign-in method ({provider})<Icon name="chevron" size={16} /></button>
        </div>
        <div className="mt-[15px] flex flex-wrap items-center gap-[18px]">
          <button className={footerButton + " text-green"} onClick={signOut}>Sign out</button>
          <button className={footerButton + " text-[13px] text-muted"} onClick={preview}>Preview settings</button>
        </div>
      </section>
      {panel === "details" && <ProfileEditor profile={demo.profile} save={saveProfile} close={close} />}
      {panel === "notifications" && <Notifications demo={demo} save={savePreferences} close={close} />}
      {panel === "provider" && (
        <Dialog title="Sign-in method" onClose={close}>
          <h2>Sign-in method</h2>
          <div className="inline-flex items-center gap-2"><ProviderMark provider={provider} /><strong>{provider}</strong></div>
          <p>Sample account · {sampleAccount.email}</p>
          <button className={secondaryButton} onClick={close}>Done</button>
        </Dialog>
      )}
    </>
  );
}
