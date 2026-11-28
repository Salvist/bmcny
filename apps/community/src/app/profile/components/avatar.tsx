import type { MemberProfile } from "@/lib/model/bulletin";

export function Avatar({ profile }: { profile: MemberProfile }) {
  const words = profile.name.trim().split(/\s+/);
  const initials = [words[0], ...(words.length > 1 ? words.slice(-1) : [])]
    .map((part) => Array.from(part)[0]).join("").toLocaleUpperCase();
  return <span className="grid size-[76px] place-items-center overflow-hidden rounded-[50%] bg-green font-community-serif text-[30px] leading-[normal] text-white mobile:size-[60px] mobile:text-[25px]" aria-hidden="true">
    {profile.photo
      // Uploaded avatars are small, local data URLs.
      // eslint-disable-next-line @next/next/no-img-element
      ? <img className="size-full object-cover" src={profile.photo} alt="" /> : initials}
  </span>;
}
