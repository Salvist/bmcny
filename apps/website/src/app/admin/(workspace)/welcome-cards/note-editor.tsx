"use client";

import { useActionState, useState } from "react";
import { SubmitButton } from "@/components/submit_button";
import { WELCOME_CARD_LIMITS, type WelcomeCardNoteState } from "@/lib/welcome-cards";
import { saveWelcomeCardNote } from "./actions";

type Props = { id: string; note: string | null; version: number };

export function WelcomeCardNoteEditor({ id, note, version }: Props) {
  const initialState: WelcomeCardNoteState = { status: "idle", version };
  const [state, formAction, pending] = useActionState(saveWelcomeCardNote.bind(null, id), initialState);
  const [draft, setDraft] = useState(note ?? "");

  return (
    <form action={formAction} onReset={(event) => event.preventDefault()} aria-busy={pending}
      className="border-t border-zinc-200 bg-zinc-50 p-5 sm:p-6">
      <label htmlFor={`note-${id}`} className="text-sm font-semibold text-zinc-800">Shared staff note</label>
      <textarea id={`note-${id}`} name="note" value={draft} onChange={(event) => setDraft(event.target.value)}
        maxLength={WELCOME_CARD_LIMITS.note} rows={3} readOnly={pending}
        className="mt-2 block w-full rounded-lg border border-zinc-400 bg-white px-3 py-2 text-base focus-visible:outline-2 focus-visible:outline-orange-700" />
      {state.status === "conflict" ? (
        <div className="mt-3 text-sm text-red-700">
          <p role="alert">This card changed while you were editing. Copy your draft before reloading to see the current note.</p>
          <button type="button" onClick={() => window.location.reload()} className="admin-button-secondary mt-2">Reload page</button>
        </div>
      ) : (
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <SubmitButton className="admin-button-secondary" pendingLabel="Saving note…">Save note</SubmitButton>
          {state.status === "success" && draft.trim() === state.note && <p role="status" className="text-sm text-emerald-800">Note saved.</p>}
          {state.status === "error" && <p role="alert" className="text-sm text-red-700">{state.message}</p>}
        </div>
      )}
    </form>
  );
}
