"use client";

import { useLayoutEffect, useRef, useState } from "react";
import styles from "./welcome.module.css";

const storageKey = "bmcny.welcome.envelopeOpened";

// Select the first-visit view before the greeting can paint on a full page load.
const showBeforePaint = `(() => {
  try { if (localStorage.getItem("${storageKey}") === "1") return; } catch {}
  document.currentScript.previousElementSibling.showModal();
})()`;

function hasOpenedEnvelope() {
  try {
    return localStorage.getItem(storageKey) === "1";
  } catch {
    return false;
  }
}

export default function WelcomeEnvelope({ hint }: { hint: string }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const fallbackTimer = useRef<number | undefined>(undefined);
  const [opening, setOpening] = useState(false);

  function revealGreeting() {
    window.clearTimeout(fallbackTimer.current);
    const dialog = dialogRef.current;
    if (!dialog?.open) return;

    dialog.close();
    document.getElementById("christmas-greeting")?.focus();
  }

  useLayoutEffect(() => {
    const dialog = dialogRef.current!;
    if (!dialog.open && !hasOpenedEnvelope()) dialog.showModal();

    function syncVisit() {
      if (dialog.open && fallbackTimer.current === undefined && hasOpenedEnvelope()) {
        revealGreeting();
      }
    }
    syncVisit();
    window.addEventListener("storage", syncVisit);
    window.addEventListener("pageshow", syncVisit);
    return () => {
      window.removeEventListener("storage", syncVisit);
      window.removeEventListener("pageshow", syncVisit);
      window.clearTimeout(fallbackTimer.current);
    };
  }, []);

  function openEnvelope() {
    if (opening) return;
    try {
      localStorage.setItem(storageKey, "1");
    } catch {
      // The invitation can still open if the browser blocks storage.
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      revealGreeting();
      return;
    }
    setOpening(true);
    // Also finish if the browser interrupts the flash before animationend.
    fallbackTimer.current = window.setTimeout(revealGreeting, 1600);
  }

  return (
    <>
      <dialog
        ref={dialogRef}
        className={styles.envelopeDialog}
        aria-label={hint}
        data-opening={opening}
        suppressHydrationWarning
        onCancel={(event) => {
          event.preventDefault();
          openEnvelope();
        }}
      >
        <button type="button" className={styles.envelopeButton} onClick={openEnvelope}>
          <span className={styles.envelopePaper} aria-hidden="true">
            <span className={styles.interior} />
            <span className={styles.pocket} />
            <span className={styles.flap}><span className={styles.seal}>✦</span></span>
          </span>
          <span className={styles.hint}>{hint}</span>
        </button>
        <span className={styles.flash} aria-hidden="true" onAnimationEnd={revealGreeting} />
      </dialog>
      <script
        type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: showBeforePaint }}
      />
    </>
  );
}
