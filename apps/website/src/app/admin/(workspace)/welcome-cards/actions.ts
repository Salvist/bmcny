"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { WELCOME_CARD_LIMITS, type WelcomeCardNoteState } from "@/lib/welcome-cards";

export async function saveWelcomeCardNote(
  id: string,
  { version }: WelcomeCardNoteState,
  formData: FormData,
): Promise<WelcomeCardNoteState> {
  const { supabase } = await requireAdmin();
  const saveError = { status: "error", version, message: "Could not save the note. Please try again." } as const;
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id) ||
      !Number.isInteger(version) || version < 0 || version > 2147483647) {
    return saveError;
  }

  const rawNote = formData.get("note");
  if (typeof rawNote !== "string" || rawNote.trim().length > WELCOME_CARD_LIMITS.note) {
    return { status: "error", version, message: "Keep the note to 5,000 characters or fewer." };
  }

  const note = rawNote.trim();
  try {
    const { data, error } = await supabase.from("welcome_cards")
      .update({ note: note || null })
      .eq("id", id)
      .eq("note_version", version)
      .select("note_version")
      .maybeSingle();

    if (error) return saveError;
    if (!data) return { status: "conflict", version };

    revalidatePath("/admin/welcome-cards");
    return { status: "success", version: data.note_version, note };
  } catch {
    return saveError;
  }
}
