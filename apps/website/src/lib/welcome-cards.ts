export const WELCOME_INTERESTS = ["jesus", "church", "youth", "baptism"] as const;

export const WELCOME_CARD_LIMITS = {
  name: 120,
  phone_number: 40,
  prayer: 5000,
  note: 5000,
} as const;

type WelcomeInterest = (typeof WELCOME_INTERESTS)[number];

type FieldErrors = {
  name?: "nameRequired" | "nameTooLong";
  phone_number?: "phoneRequired" | "phoneInvalid";
  interests?: "interestsInvalid";
  prayer?: "prayerTooLong";
};

export type WelcomeCardFormState =
  | { status: "idle" | "success" }
  | { status: "error"; fieldErrors: FieldErrors }
  | { status: "error"; error: "storageError" };

export type WelcomeCard = {
  id: string;
  created_at: string;
  name: string;
  phone_number: string;
  interests: WelcomeInterest[];
  prayer: string | null;
  note: string | null;
  note_version: number;
};

export type WelcomeCardNoteState = { version: number } & (
  | { status: "idle" | "conflict" }
  | { status: "success"; note: string }
  | { status: "error"; message: string }
);

export function validateWelcomeCard(formData: FormData) {
  function getText(key: "name" | "phone_number" | "prayer") {
    const value = formData.get(key);
    return typeof value === "string" ? value.trim() : "";
  }

  const name = getText("name");
  const phone_number = getText("phone_number");
  const prayer = getText("prayer");
  const submittedInterests = formData.getAll("interests");
  const interests = WELCOME_INTERESTS.filter((interest) => submittedInterests.includes(interest));
  const fieldErrors: FieldErrors = {};

  if (!name) fieldErrors.name = "nameRequired";
  else if (name.length > WELCOME_CARD_LIMITS.name) fieldErrors.name = "nameTooLong";

  const digitCount = phone_number.replace(/\D/g, "").length;
  if (!phone_number) fieldErrors.phone_number = "phoneRequired";
  else if (phone_number.length > WELCOME_CARD_LIMITS.phone_number ||
    !/^\+?[0-9 ().-]+$/.test(phone_number) || digitCount < 7 || digitCount > 15) {
    fieldErrors.phone_number = "phoneInvalid";
  }

  if (interests.length !== submittedInterests.length) fieldErrors.interests = "interestsInvalid";
  if (prayer.length > WELCOME_CARD_LIMITS.prayer) fieldErrors.prayer = "prayerTooLong";

  return { values: { name, phone_number, interests, prayer: prayer || null }, fieldErrors };
}
