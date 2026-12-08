"use server";

import { createClient } from "@/lib/supabase/server";
import { validateWelcomeCard, type WelcomeCardFormState } from "@/lib/welcome-cards";

export async function submitWelcomeCard(
  _state: WelcomeCardFormState,
  formData: FormData,
): Promise<WelcomeCardFormState> {
  const { values, fieldErrors } = validateWelcomeCard(formData);
  if (Object.keys(fieldErrors).length > 0) return { status: "error", fieldErrors };

  try {
    const supabase = await createClient();
    const { error } = await supabase.from("welcome_cards").insert(values);
    if (!error) return { status: "success" };
  } catch {
    return { status: "error", error: "storageError" };
  }

  return { status: "error", error: "storageError" };
}
