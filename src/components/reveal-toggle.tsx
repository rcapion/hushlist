"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

import { showReservationsAction, veilReservationsAction } from "@/app/actions";
import { useT } from "@/i18n/client";

/**
 * Reservations are veiled by default for adults (Richard, 2026-11-28: no code,
 * against glimpses). "Vis det" sits in the line that says they are hidden —
 * where the question comes up, and the header had no room on a phone.
 */
export function ShowReservedButton() {
  const t = useT();
  return (
    <form action={showReservationsAction} className="inline">
      <button type="submit" className="underline underline-offset-2 hover:text-ink">{t.list.reveal.show}</button>
    </form>
  );
}

/**
 * While shown: a band across the top of every list, so it is plain that the
 * screen is not safe to hand over, with Skjul in it.
 *
 * Veils again on its own: when the page goes to the background (the phone
 * locked or handed over, another app), and when the time is up. The server
 * already refuses after the cookie expires; the refresh only brings the screen
 * in line with it.
 */
export function ShownBand({ until }: { until: number }) {
  const t = useT();
  const router = useRouter();

  useEffect(() => {
    const veil = () => {
      if (document.visibilityState !== "hidden") return;
      void fetch("/api/skjul", { method: "POST", keepalive: true });
    };
    const back = () => {
      if (document.visibilityState === "visible") router.refresh();
    };
    // Back from the bfcache: the page is the old one, reservations and all.
    const shown = (e: PageTransitionEvent) => e.persisted && router.refresh();
    const timer = setTimeout(() => router.refresh(), Math.max(0, until - Date.now()) + 500);
    document.addEventListener("visibilitychange", veil);
    document.addEventListener("visibilitychange", back);
    window.addEventListener("pagehide", veil);
    window.addEventListener("pageshow", shown);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", veil);
      document.removeEventListener("visibilitychange", back);
      window.removeEventListener("pagehide", veil);
      window.removeEventListener("pageshow", shown);
    };
  }, [until, router]);

  return (
    <div className="no-print sticky top-0 z-10 -mx-5 -mt-6 mb-4 flex items-center justify-between gap-4 bg-taken px-5 py-2 text-sm text-card">
      <span>{t.list.reveal.shown}</span>
      <form action={veilReservationsAction}>
        <button type="submit" className="rounded-full border border-current px-3 py-0.5 font-medium">{t.list.reveal.hide}</button>
      </form>
    </div>
  );
}
