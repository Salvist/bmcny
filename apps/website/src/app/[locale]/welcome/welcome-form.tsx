"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { SubmitButton } from "@/components/submit_button";
import { WELCOME_CARD_LIMITS, WELCOME_INTERESTS, type WelcomeCardFormState } from "@/lib/welcome-cards";
import { submitWelcomeCard } from "./actions";
import styles from "./welcome.module.css";

const initialState: WelcomeCardFormState = { status: "idle" };

export default function WelcomeForm() {
  const t = useTranslations("welcome");
  const [state, formAction, pending] = useActionState(submitWelcomeCard, initialState);
  const [contact, setContact] = useState({ name: "", phone_number: "" });
  const [interests, setInterests] = useState<string[]>([]);
  const [prayer, setPrayer] = useState("");
  const formRef = useRef<HTMLFormElement>(null);
  const confirmationRef = useRef<HTMLParagraphElement>(null);
  const errors = "fieldErrors" in state ? state.fieldErrors : undefined;

  useEffect(() => {
    if (state.status === "success") {
      confirmationRef.current?.focus();
    } else if ("fieldErrors" in state) {
      formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
    }
  }, [state]);

  if (state.status === "success") {
    return <p ref={confirmationRef} tabIndex={-1} className={styles.confirmation}>{t("success")}</p>;
  }

  // React resets action forms even when the action returns a recoverable error.
  return (
    <form ref={formRef} action={formAction} onReset={(event) => event.preventDefault()}
      aria-busy={pending} className={styles.form} aria-labelledby="welcome-card">
      <div className={styles.pair}>
        {(["name", "phone_number"] as const).map((field) => {
          const isPhone = field === "phone_number";
          const fieldError = errors?.[field];
          const id = `welcome-${field}`;
          return (
            <div key={field}>
              <label htmlFor={id}>{t(isPhone ? "phone" : "name")}</label>
              <input id={id} name={field} type={isPhone ? "tel" : "text"} required
                autoComplete={isPhone ? "tel" : "name"} maxLength={WELCOME_CARD_LIMITS[field]}
                value={contact[field]} onChange={(event) => setContact({ ...contact, [field]: event.target.value })}
                readOnly={pending} aria-invalid={Boolean(fieldError)} aria-describedby={fieldError ? `${id}-error` : undefined} />
              {fieldError && <p id={`${id}-error`} className={styles.error}>{t(`errors.${fieldError}`)}</p>}
            </div>
          );
        })}
      </div>
      <fieldset disabled={pending}>
        <legend>{t("interests")}</legend>
        <div className={styles.choices}>
          {WELCOME_INTERESTS.map((interest, index) => (
            <label key={interest}>
              <input type="checkbox" name="interests" value={interest} checked={interests.includes(interest)}
                aria-invalid={Boolean(errors?.interests && index === 0)}
                aria-describedby={errors?.interests ? "welcome-interests-error" : undefined}
                onChange={(event) => setInterests(event.target.checked
                  ? [...interests, interest]
                  : interests.filter((selected) => selected !== interest))} />
              {t(interest)}
            </label>
          ))}
        </div>
        {errors?.interests && <p id="welcome-interests-error" className={styles.error}>{t(`errors.${errors.interests}`)}</p>}
      </fieldset>
      <div>
        <label htmlFor="welcome-prayer">{t("prayer")}</label>
        <textarea id="welcome-prayer" name="prayer" rows={3} maxLength={WELCOME_CARD_LIMITS.prayer}
          value={prayer} onChange={(event) => setPrayer(event.target.value)} readOnly={pending}
          aria-invalid={Boolean(errors?.prayer)} aria-describedby={errors?.prayer ? "welcome-prayer-error" : undefined} />
        {errors?.prayer && <p id="welcome-prayer-error" className={styles.error}>{t(`errors.${errors.prayer}`)}</p>}
      </div>
      <div className={styles.submit}>
        <SubmitButton pendingLabel={t("submitting")}>{t("submit")}</SubmitButton>
        {"error" in state && <p role="alert" className={styles.error}>{t(`errors.${state.error}`)}</p>}
      </div>
    </form>
  );
}
