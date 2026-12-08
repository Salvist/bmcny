"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import styles from "./welcome.module.css";

const storageKey = "bmcny.welcome.treeLit";

export default function WelcomeTree({ hint, litLabel }: { hint: string; litLabel: string }) {
  const [phase, setPhase] = useState<"asleep" | "waking" | "lit">("asleep");

  useEffect(() => {
    try {
      if (sessionStorage.getItem(storageKey) === "1") setPhase("lit");
    } catch {
      // The tree still works when browser storage is unavailable.
    }
  }, []);

  function wakeTree() {
    if (phase !== "asleep") return;
    setPhase(window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "lit" : "waking");
    try {
      sessionStorage.setItem(storageKey, "1");
    } catch {
      // Keep the glow for the current page even if it cannot be saved.
    }
  }

  return (
    <button type="button" className={styles.tree} data-phase={phase}
      aria-label={phase === "asleep" ? hint : litLabel}
      aria-disabled={phase !== "asleep"} onClick={wakeTree}>
      <span className={styles.treeArt} aria-hidden="true">
        <Image src="/welcome-tree.webp" alt="" width={405} height={444}
          sizes="(min-width: 768px) 340px, 200px" preload />
        <span className={styles.star} onAnimationEnd={() => setPhase("lit")} />
      </span>
      <span className={styles.whisper}>{hint}</span>
    </button>
  );
}
