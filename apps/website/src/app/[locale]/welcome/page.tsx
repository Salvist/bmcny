import WelcomeEnvelope from "./welcome-envelope";
import WelcomeTree from "./welcome-tree";
import styles from "./welcome.module.css";
import { Kaushan_Script } from "next/font/google";
import { getTranslations } from "next-intl/server";

const kaushanScript = Kaushan_Script({
  subsets: ["latin"],
  weight: "400",
});

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "welcome" });
  return {
    title: `${t("title")} | BMC NY`,
    description: t("invite"),
    alternates: {
      canonical: locale === "en" ? "/welcome" : "/id/welcome",
      languages: { en: "/welcome", id: "/id/welcome" },
    },
  };
}

export default async function WelcomePage({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "welcome" });

  return (
    <main className={styles.page}>
      <WelcomeEnvelope hint={t("openEnvelope")} />
      <section className={styles.hero} aria-labelledby="christmas-greeting">
        <div className={styles.invitation}>
          <div className={styles.copy}>
            <h1 id="christmas-greeting" tabIndex={-1}>{t("greeting")}</h1>
            <p>{t("thanks")}</p>
          </div>
          <WelcomeTree />
          <a className={styles.open} href="#welcome-card">
            {t("openCard")} <span aria-hidden="true">↓</span>
          </a>
        </div>
      </section>
      <section className={styles.card} aria-labelledby="welcome-card">
        <div className={styles.intro}>
          <h2 id="welcome-card" className={kaushanScript.className} tabIndex={-1}>{t("title")}</h2>
          <p>{t("blessing")} {t("invite")}</p>
        </div>
        <form className={styles.form} aria-labelledby="welcome-card">
          <div className={styles.pair}>
            <label>{t("name")}<input type="text" autoComplete="name" /></label>
            <label>{t("phone")}<input type="tel" autoComplete="tel" /></label>
          </div>
          <fieldset>
            <legend>{t("interests")}</legend>
            <div className={styles.choices}>
              {(["jesus", "church", "youth", "baptism"] as const).map((interest) => (
                <label key={interest}>
                  <input type="checkbox" />
                  {t(interest)}
                </label>
              ))}
            </div>
          </fieldset>
          <label>{t("prayer")}<textarea rows={3} /></label>
          <div className={styles.submit}>
            <button type="submit" disabled aria-describedby="welcome-preview">{t("submit")}</button>
            <p id="welcome-preview">{t("preview")}</p>
          </div>
        </form>
      </section>
    </main>
  );
}
