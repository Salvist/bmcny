import { actions, primaryButton, secondaryButton, textButton } from "@/app/components/page-styles";
import { useState } from "react";
import { Dialog } from "@/app/components/detail-dialog";
import type { Demo, MemberProfile, Preferences } from "@/lib/model/bulletin";
import { Avatar } from "./avatar";

async function readPhoto(file: File) {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    throw new Error("Choose a JPG, PNG, or WebP image.");
  }
  const bitmap = await createImageBitmap(file);
  try {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 256;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error();
    const side = Math.min(bitmap.width, bitmap.height);
    ctx.drawImage(bitmap, (bitmap.width-side)/2, (bitmap.height-side)/2, side, side, 0, 0, 256, 256);
    return canvas.toDataURL("image/png");
  } finally {
    bitmap.close();
  }
}

type Save<T> = (value: T) => boolean;
const storageError = "Couldn’t save to this browser. Your edits are still here. Check browser storage and try again.";

export function ProfileEditor({ profile, save, close }: { profile: MemberProfile; save: Save<MemberProfile>; close: () => void }) {
  const [draft, setDraft] = useState(profile);
  const [error, setError] = useState("");
  const [reading, setReading] = useState(false);
  return <Dialog title="Edit profile" onClose={close}>
    <h2>Edit profile</h2>
    <form onSubmit={(event) => {
      event.preventDefault();
      if (reading) return;
      if (save({ ...draft, name: draft.name.trim(), email: draft.email.trim(), phone: draft.phone.trim() })) close();
      else setError(storageError);
    }}>
      <div className="mb-[18px] grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4">
        <Avatar profile={draft} />
        <div>
          <label>Profile photo
            <input type="file" accept="image/jpeg,image/png,image/webp" disabled={reading} onChange={async (event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (!file) return;
              setReading(true);
              setError("");
              try {
                const photo = await readPhoto(file);
                setDraft((current) => ({ ...current, photo }));
              } catch {
                setError("Couldn’t read this photo. Choose a JPG, PNG, or WebP image and try again.");
              } finally {
                setReading(false);
              }
            }} />
          </label>
          {draft.photo && <button type="button" className={textButton} disabled={reading} onClick={() => setDraft({ ...draft, photo: "" })}>Remove photo</button>}
        </div>
      </div>
      <label>Display name<input autoComplete="name" required pattern=".*\S.*" value={draft.name} onChange={e => setDraft({ ...draft, name: e.target.value })} /></label>
      <label>Contact email<input type="email" autoComplete="email" required value={draft.email} onChange={e => setDraft({ ...draft, email: e.target.value })} /></label>
      <label>Phone number (optional)<input type="tel" autoComplete="tel" value={draft.phone} onChange={e => setDraft({ ...draft, phone: e.target.value })} /></label>
      {error && <p role="alert">{error}</p>}
      <div className={actions}><button className={primaryButton} disabled={reading}>Save changes</button><button type="button" className={secondaryButton} onClick={close}>Cancel</button></div>
    </form>
  </Dialog>;
}

export function Notifications({ demo, save, close }: { demo: Demo; save: Save<Preferences>; close: () => void }) {
  const [draft, setDraft] = useState(demo.preferences);
  const [error, setError] = useState(false);
  const options = { gatherings: "Gathering reminders", rsvps: "RSVP updates", assignments: "Assignment reminders" } as const;
  return <Dialog title="Notifications" onClose={close}>
    <h2>Notifications</h2>
    <p>Preview settings are saved on this device.</p>
    {(Object.keys(options) as (keyof Preferences)[]).filter(k => k !== "assignments" || demo.volunteer).map(k =>
      <label className="flex items-center justify-between border-b border-rule py-3" key={k}>{options[k]}<input className="h-6 w-[42px] cursor-pointer appearance-none rounded-[14px] bg-[#697568] p-[3px] before:block before:size-4 before:rounded-full before:bg-white checked:bg-green checked:before:translate-x-[17px]" type="checkbox" role="switch" checked={draft[k]} onChange={e => setDraft({ ...draft, [k]: e.target.checked })} /></label>
    )}
    {error && <p role="alert">{storageError}</p>}
    <div className={actions}><button className={primaryButton} onClick={() => save(draft) ? close() : setError(true)}>Save changes</button><button className={secondaryButton} onClick={close}>Cancel</button></div>
  </Dialog>;
}
