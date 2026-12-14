"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { createId, initialJournal } from "@/lib/app-data";
import type { JournalEntry } from "@/lib/app-data";
import { usePersistentState } from "@/lib/use-persistent-state";

export function KitchenJournalPage() {
  const [entries, setEntries] = usePersistentState<JournalEntry[]>("mise-bloom-journal", initialJournal);
  const [formOpen, setFormOpen] = useState(false);
  const [search, setSearch] = useState("");
  const filtered = useMemo(() => entries.filter((entry) =>
    `${entry.title} ${entry.notes}`.toLowerCase().includes(search.toLowerCase()),
  ), [entries, search]);

  function addEntry(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const title = String(formData.get("title") ?? "").trim();
    const notes = String(formData.get("notes") ?? "").trim();
    const rating = Number(formData.get("rating"));
    if (!title) return;
    setEntries((current) => [{
      id: createId(),
      title,
      notes,
      rating,
      cookedAt: new Date().toISOString(),
    }, ...current]);
    event.currentTarget.reset();
    setFormOpen(false);
  }

  return <>
    <div className="page-heading"><div><p className="eyebrow">A LITTLE MEMORY BOOK FOR YOUR KITCHEN</p><h1>Kitchen Journal</h1><p className="heading-subtitle">Keep the dishes, notes, and small wins you want to remember.</p></div><button className="primary-button" onClick={() => setFormOpen((open) => !open)}>＋ Add a note</button></div>
    <section className="journal-intro"><span>✎</span><div><h2>Your kitchen has stories.</h2><p>Recipes you cooked in Cook Mode appear here automatically. Add a note anytime to remember what worked.</p></div></section>
    {formOpen && <form className="journal-form" onSubmit={addEntry}><label>Dish or kitchen moment<input name="title" placeholder="What did you make?" required maxLength={100} /></label><label>Your note<textarea name="notes" placeholder="What would you change or remember next time?" rows={3} maxLength={500} /></label><label>How did it turn out?<select name="rating" defaultValue="0"><option value="0">No rating</option><option value="1">1 star</option><option value="2">2 stars</option><option value="3">3 stars</option><option value="4">4 stars</option><option value="5">5 stars</option></select></label><div className="journal-form-actions"><button className="text-button" type="button" onClick={() => setFormOpen(false)}>Cancel</button><button className="primary-button" type="submit">Save note</button></div></form>}
    <div className="journal-toolbar"><div><h2>Kitchen memories</h2><p>{entries.length} {entries.length === 1 ? "entry" : "entries"}</p></div>{entries.length > 0 && <div className="search-box journal-search"><span>⌕</span><input aria-label="Search journal" placeholder="Search your notes" value={search} onChange={(event) => setSearch(event.target.value)} /></div>}</div>
    <section className="journal-list">{filtered.map((entry) => <article className="journal-entry" key={entry.id}><div className="journal-date">{new Date(entry.cookedAt).toLocaleDateString(undefined, { month: "short", day: "numeric" })}</div><div className="journal-entry-icon">🍽️</div><div className="journal-entry-content"><div className="journal-entry-title"><h3>{entry.title}</h3>{entry.rating > 0 && <span className="journal-rating" aria-label={`${entry.rating} out of 5 stars`}>{"★".repeat(entry.rating)}{"☆".repeat(5 - entry.rating)}</span>}</div><p>{entry.notes || "No note added."}</p></div><button className="delete-button journal-delete" onClick={() => setEntries((current) => current.filter((item) => item.id !== entry.id))} aria-label={`Remove journal entry for ${entry.title}`}>×</button></article>)}{filtered.length === 0 && <div className="empty-state"><span>✎</span><h2>{entries.length ? "No matching notes" : "A blank page, ready for you"}</h2><p>{entries.length ? "Try a different search." : "Finish a recipe in Cook Mode or add your first kitchen memory."}</p>{!entries.length && <button className="primary-button" onClick={() => setFormOpen(true)}>＋ Write your first note</button>}</div>}</section>
    <div className="journal-footer"><span>✿</span><p>Your journal is saved in this browser.</p><Link href="/recipes">Open your recipe box →</Link></div>
  </>;
}
