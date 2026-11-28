import { veilReservations } from "@/lib/session";

/**
 * Veils the reservations again when the page goes to the background — the
 * phone locked, handed over, another app opened. Called with keepalive from
 * RevealToggle, because a server action may not finish while the page hides.
 * Only ever hides, so it needs no login and no token.
 */
export async function POST() {
  await veilReservations();
  return new Response(null, { status: 204 });
}
