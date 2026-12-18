"use client";

import Link from "next/link";
import { useId, useRef, useState } from "react";
import styles from "./preferences.module.css";

const storageKey = "emaar-india-cookie-preferences-v1";
const essentialOnly = { analytics: false, marketing: false };
const options = [
  ["analytics", "Analytics", "Anonymous figures on which pages are read and how the site performs, so we can improve it."],
  ["marketing", "Marketing", "Lets us show you property and launch advertising that is relevant to you, here and elsewhere."],
];

export default function FooterPreferences({ onNavigate, config = null }) {
  const cfg = config || {};
  const dialog = useRef(null);
  const titleId = useId();
  const [choices, setChoices] = useState(essentialOnly);
  const [error, setError] = useState("");
  const optionRows = [
    [
      "analytics",
      cfg.analytics_title || options[0][1],
      cfg.analytics_text || options[0][2],
    ],
    [
      "marketing",
      cfg.marketing_title || options[1][1],
      cfg.marketing_text || options[1][2],
    ],
  ];

  function open() {
    let saved;
    try {
      saved = JSON.parse(localStorage.getItem(storageKey));
    } catch {
      // Storage can be disabled by the browser.
    }
    setChoices({ analytics: saved?.analytics === true, marketing: saved?.marketing === true });
    setError("");
    dialog.current.showModal();
  }

  function save(value) {
    try {
      localStorage.setItem(storageKey, JSON.stringify(value));
    } catch {
      setError(cfg.storage_error || "Your browser could not save these preferences. Allow site storage and try again.");
      return;
    }
    window.dispatchEvent(new CustomEvent("emaar:cookie-preferences", { detail: value }));
    dialog.current.close();
  }

  return (
    <>
      <Link className={styles.footerLink} href={cfg.sitemap_href || "/html-sitemap"} onNavigate={onNavigate}>{cfg.sitemap_label || "Sitemap"}</Link>
      <button className={styles.footerLink} type="button" aria-haspopup="dialog" onClick={open}>{cfg.trigger_label || "Cookie preferences"}</button>
      <dialog ref={dialog} className={styles.dialog} aria-labelledby={titleId}
        onKeyDown={event => { if (event.key === "Escape") event.stopPropagation(); }}
        onClick={event => { if (event.target === dialog.current) dialog.current.close(); }}>
        <div className={styles.panel}>
          <button type="button" className={styles.close} aria-label={cfg.close_label || "Close cookie preferences"} onClick={() => dialog.current.close()}>×</button>
          <p className={styles.eyebrow}>{cfg.modal_eyebrow || "Your privacy"}</p>
          <h2 id={titleId}>{cfg.modal_title || "Cookie preferences"}</h2>
          <p className={styles.intro}>{cfg.modal_intro || "Choose what Emaar may record. You can change this at any time from the legal line at the foot of the page."}</p>
          <div className={styles.row}>
            <div><strong>{cfg.essential_title || "Essential"}</strong><p>{cfg.essential_text || "Security, your chosen language, and remembering this decision. The site cannot work without them."}</p></div>
            <span className={styles.always}>{cfg.essential_badge || "Always on"}</span>
          </div>
          {optionRows.map(([key, label, description]) => (
            <div className={styles.row} key={key}>
              <div><strong>{label}</strong><p>{description}</p></div>
              <button type="button" className={styles.toggle} role="switch" aria-label={label} aria-checked={choices[key]}
                onClick={() => setChoices(previous => ({ ...previous, [key]: !previous[key] }))} />
            </div>
          ))}
          <div className={styles.actions}>
            <button type="button" onClick={() => save(essentialOnly)}>{cfg.reject_label || "Essential only"}</button>
            <button type="button" onClick={() => save(choices)}>{cfg.save_label || "Save preferences"}</button>
          </div>
          {error && <p role="alert">{error}</p>}
          <Link href={cfg.full_policy_href || "/privacy-policy"} className={styles.policy} onClick={() => dialog.current.close()}>{cfg.full_policy_label || "Read the full privacy policy."}</Link>
        </div>
      </dialog>
    </>
  );
}
