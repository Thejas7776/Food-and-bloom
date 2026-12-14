"use client";

import { useMemo, useState } from "react";
import { createId, initialPantry } from "@/lib/app-data";
import type { PantryItem, PantryStatus } from "@/lib/app-data";
import { usePersistentState } from "@/lib/use-persistent-state";

export function PantryPage() {
  const [items, setItems] = usePersistentState<PantryItem[]>("pantrypal-pantry", initialPantry);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"ALL" | PantryStatus>("ALL");
  const [formOpen, setFormOpen] = useState(false);
  const [name, setName] = useState("");
  const [quantity, setQuantity] = useState("");
  const [category, setCategory] = useState("Produce");
  const [status, setStatus] = useState<PantryStatus>("GOOD");

  const visibleItems = useMemo(() => items.filter((item) => {
    const matchesText = `${item.name} ${item.category}`.toLowerCase().includes(search.toLowerCase());
    return matchesText && (filter === "ALL" || item.status === filter);
  }), [filter, items, search]);

  function addItem(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!name.trim() || !quantity.trim()) return;
    setItems((current) => [{ id: createId(), name: name.trim(), quantity: quantity.trim(), category, status }, ...current]);
    setName("");
    setQuantity("");
    setStatus("GOOD");
    setFormOpen(false);
  }

  return <>
    <div className="page-heading"><div><p className="eyebrow">A HOME FOR EVERY INGREDIENT</p><h1>Your pantry, in good order</h1><p className="heading-subtitle">Know what you have. Love what you make.</p></div><button className="primary-button" onClick={() => setFormOpen((open) => !open)}>＋ Add an item</button></div>
    <div className="pantry-toolbar"><div className="search-box"><span>⌕</span><input aria-label="Search pantry items" placeholder="Search ingredients..." value={search} onChange={(event) => setSearch(event.target.value)} /></div><div className="filter-pills">{(["ALL", "GOOD", "LOW", "EXPIRING"] as const).map((option) => <button className={filter === option ? "selected" : ""} key={option} onClick={() => setFilter(option)}>{option === "ALL" ? "Everything" : option === "GOOD" ? "Looking good" : option === "LOW" ? "Running low" : "Use soon"}</button>)}</div></div>
    {formOpen && <form className="add-item-form" onSubmit={addItem}><label>Ingredient<input autoFocus placeholder="e.g. Lemons" value={name} onChange={(event) => setName(event.target.value)} required /></label><label>Amount<input placeholder="e.g. 4" value={quantity} onChange={(event) => setQuantity(event.target.value)} required /></label><label>Category<select value={category} onChange={(event) => setCategory(event.target.value)}>{["Produce", "Grains", "Dairy & eggs", "Canned goods", "Spices", "Other"].map((item) => <option key={item}>{item}</option>)}</select></label><label>Status<select value={status} onChange={(event) => setStatus(event.target.value as PantryStatus)}><option value="GOOD">Looking good</option><option value="LOW">Running low</option><option value="EXPIRING">Use soon</option></select></label><button className="primary-button" type="submit">Save item</button></form>}
    <div className="inventory-summary"><span><b>{visibleItems.length}</b> {visibleItems.length === 1 ? "ingredient" : "ingredients"}</span><span>Sorted by recently added</span></div>
    <section className="pantry-grid">{visibleItems.map((item) => <PantryCard item={item} onDelete={() => setItems((current) => current.filter((entry) => entry.id !== item.id))} onStatusChange={(nextStatus) => setItems((current) => current.map((entry) => entry.id === item.id ? { ...entry, status: nextStatus } : entry))} key={item.id} />)}{visibleItems.length === 0 && <div className="empty-state"><span>🔎</span><h2>No ingredients found</h2><p>Try a different search or filter.</p></div>}</section>
  </>;
}

function PantryCard({ item, onDelete, onStatusChange }: { item: PantryItem; onDelete: () => void; onStatusChange: (status: PantryStatus) => void }) {
  const tone = item.status === "GOOD" ? "green" : item.status === "LOW" ? "amber" : "red";
  const label = item.status === "GOOD" ? "Looking good" : item.status === "LOW" ? "Running low" : "Use soon";
  return <article className="pantry-card"><div className={`pantry-card-art ${tone}`}>{item.category === "Produce" || item.category === "Vegetables" ? "🥬" : item.category === "Dairy & eggs" ? "🥚" : item.category === "Grains" ? "🌾" : item.category === "Canned goods" ? "🥫" : "🧺"}<button className="delete-button" onClick={onDelete} aria-label={`Remove ${item.name}`}>×</button></div><div className="pantry-card-body"><div className="pantry-card-top"><span className="category-label">{item.category}</span><span className={`status ${tone}`}>{label}</span></div><h3>{item.name}</h3><div className="pantry-card-bottom"><span>Amount <b>{item.quantity}</b></span><select aria-label={`Update status for ${item.name}`} value={item.status} onChange={(event) => onStatusChange(event.target.value as PantryStatus)}><option value="GOOD">Good</option><option value="LOW">Low</option><option value="EXPIRING">Use soon</option></select></div></div></article>;
}
