import { iconTile } from "./page-styles";
import { AccountChoices, type Provider } from "./account";
import { Icon } from "./icons";

export function ProfileSignIn({ onContinue }: { onContinue: (provider: Provider) => void }) {
  return (
    <section className="w-full max-w-[460px] rounded-[14px] border border-rule bg-[#fffefa] p-[clamp(22px,4vw,36px)]">
      <span className={iconTile}><Icon name="person" /></span>
      <h2 className="mt-4 mb-2.5 text-[clamp(29px,4vw,38px)] leading-[1.08] tracking-[-.04em]">Welcome to your community profile</h2>
      <p className="mb-6 text-muted">Sign in or create an account to RSVP to events and see your schedule.</p>
      <AccountChoices onContinue={onContinue} />
    </section>
  );
}
