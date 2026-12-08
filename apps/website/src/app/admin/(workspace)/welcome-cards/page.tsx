import type { Metadata } from "next";
import Link from "next/link";
import { formatPrayerDate } from "@/lib/admin-dashboard";
import { requireAdmin } from "@/lib/auth";
import type { WelcomeCard } from "@/lib/welcome-cards";
import { welcome as welcomeLabels } from "@/messages/en.json";
import { WelcomeCardNoteEditor } from "./note-editor";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Welcome Cards | BMCNY Admin",
  robots: { index: false, follow: false },
};

const PAGE_SIZE = 50;

type Props = { searchParams: Promise<{ page?: string | string[] }> };

export default async function WelcomeCardsInbox({ searchParams }: Props) {
  const { supabase } = await requireAdmin();
  const { page: rawPage } = await searchParams;
  const parsedPage = typeof rawPage === "string" && /^\d+$/.test(rawPage) ? Number(rawPage) : 1;
  const page = Number.isSafeInteger(parsedPage) && parsedPage > 0 && parsedPage <= Math.floor(2147483647 / PAGE_SIZE)
    ? parsedPage : 1;
  const offset = (page - 1) * PAGE_SIZE;
  const { data, error, count } = await supabase.from("welcome_cards")
    .select("id, created_at, name, phone_number, interests, prayer, note, note_version", { count: "exact" })
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .range(offset, offset + PAGE_SIZE - 1);
  const cards = (data ?? []) as WelcomeCard[];
  const hasNextPage = !error && offset + cards.length < (count ?? 0);

  return (
    <div className="mx-auto max-w-4xl">
      <header className="mb-7 sm:mb-8">
        <h1 className="admin-page-title">Welcome Cards</h1>
      </header>
      {error ? (
        <p role="alert" className="admin-card border-red-200 p-5 text-sm text-red-700">Welcome Cards could not be loaded. Please refresh the page to try again.</p>
      ) : cards.length === 0 ? (
        <p className="admin-card p-5 text-sm text-zinc-600">
          {page === 1 ? "No Welcome Cards have been submitted yet." : "No Welcome Cards on this page."}
        </p>
      ) : (
        <section aria-label="Welcome Cards inbox" className="space-y-5">
          {cards.map((card) => (
            <article key={card.id} aria-labelledby={`card-${card.id}`} className="admin-card overflow-hidden">
              <div className="space-y-4 p-5 sm:p-6">
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <h2 id={`card-${card.id}`} className="font-semibold [overflow-wrap:anywhere]">{card.name}</h2>
                  <time dateTime={card.created_at} className="text-xs text-zinc-600">{formatPrayerDate(card.created_at)}</time>
                </div>
                <a href={`tel:${card.phone_number.replace(/[^+\d]/g, "")}`} className="inline-block text-sm text-orange-800 underline underline-offset-4">{card.phone_number}</a>
                {card.interests.length > 0 && (
                  <div>
                    <h3 className="text-sm font-semibold text-zinc-800">Interests</h3>
                    <ul className="mt-1 list-disc space-y-0.5 pl-5 text-sm text-zinc-700">
                      {[...new Set(card.interests)].map((interest) => <li key={interest}>{welcomeLabels[interest]}</li>)}
                    </ul>
                  </div>
                )}
                {card.prayer && (
                  <div>
                    <h3 className="text-sm font-semibold text-zinc-800">Prayer message</h3>
                    <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-zinc-700 [overflow-wrap:anywhere]">{card.prayer}</p>
                  </div>
                )}
              </div>
              <WelcomeCardNoteEditor id={card.id} note={card.note} version={card.note_version} />
            </article>
          ))}
        </section>
      )}
      {(page > 1 || hasNextPage) && (
        <nav aria-label="Inbox pagination" className="mt-6 flex flex-wrap items-center justify-between gap-4 text-sm">
          {page > 1 ? <Link href={`/welcome-cards?page=${page - 1}`} className="admin-button-secondary">Previous</Link> : <span />}
          <span className="text-zinc-600">Page {page}</span>
          {hasNextPage ? <Link href={`/welcome-cards?page=${page + 1}`} className="admin-button-secondary">Next</Link> : <span />}
        </nav>
      )}
    </div>
  );
}
