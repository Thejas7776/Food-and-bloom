"use client";

import { useMemo, useState } from "react";
import { createId, initialShopping } from "@/lib/app-data";
import type { ShoppingItem } from "@/lib/app-data";
import { usePersistentState } from "@/lib/use-persistent-state";

export function ShoppingPage() {
  const [items, setItems] = usePersistentState<ShoppingItem[]>("pantrypal-shopping", initialShopping);
  const [name, setName] = useState("");
  const [quantity, setQuantity] = useState("");
  const remaining = useMemo(() => items.filter((item) => !item.checked), [items]);
  const checked = items.filter((item) => item.checked);

  function addItem(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!name.trim()) return;
    setItems((current) => [...current, { id: createId(), name: name.trim(), quantity: quantity.trim() || "1", checked: false }]);
    setName("");
    setQuantity("");
  }

  return <>
    <div className="page-heading"><div><p className="eyebrow">YOUR NEXT LITTLE SHOP</p><h1>Shopping list</h1><p className="heading-subtitle">The things you need, all in one happy place.</p></div><div className="list-progress"><span>{remaining.length} to pick up</span><div><i style={{ width: `${items.length ? checked.length / items.length * 100 : 0}%` }} /></div></div></div>
    <div className="shopping-layout"><section className="panel shopping-panel"><div className="panel-heading"><div><p>✦ A THOUGHTFUL LITTLE LIST</p><h2>Grocery run</h2></div><button className="text-button" onClick={() => setItems((current) => current.filter((item) => !item.checked))} disabled={!checked.length}>Clear done</button></div>
      <form className="shopping-add-form" onSubmit={addItem}><input aria-label="Add an item" placeholder="Add something to your list..." value={name} onChange={(event) => setName(event.target.value)} required /><input aria-label="Quantity" className="quantity-input" placeholder="Qty" value={quantity} onChange={(event) => setQuantity(event.target.value)} /><button className="primary-button" type="submit">＋ Add</button></form>
      <div className="shopping-group"><h3>TO PICK UP <span>{remaining.length}</span></h3>{remaining.map((item) => <ShoppingRow item={item} onToggle={() => setItems((current) => current.map((entry) => entry.id === item.id ? { ...entry, checked: !entry.checked } : entry))} onRemove={() => setItems((current) => current.filter((entry) => entry.id !== item.id))} key={item.id} />)}{!remaining.length && <p className="empty-note">Everything is checked off. You’re all set!</p>}</div>
      {checked.length > 0 && <div className="shopping-group checked-group"><h3>IN YOUR BASKET <span>{checked.length}</span></h3>{checked.map((item) => <ShoppingRow item={item} onToggle={() => setItems((current) => current.map((entry) => entry.id === item.id ? { ...entry, checked: !entry.checked } : entry))} onRemove={() => setItems((current) => current.filter((entry) => entry.id !== item.id))} key={item.id} />)}</div>}
    </section>
    <aside className="shopping-aside"><div className="aside-illustration">🧺<span>✦</span></div><p className="eyebrow">A GOOD LITTLE HABIT</p><h2>Only buy what you need.</h2><p>Checking your pantry before you shop helps your budget and keeps good food from going to waste.</p><div className="aside-stat"><span>Still on the list</span><b>{remaining.length} items</b></div></aside></div>
  </>;
}

function ShoppingRow({ item, onToggle, onRemove }: { item: ShoppingItem; onToggle: () => void; onRemove: () => void }) {
  return <div className={`shopping-row ${item.checked ? "done" : ""}`}><button className="check-button" onClick={onToggle} aria-label={item.checked ? `Uncheck ${item.name}` : `Check off ${item.name}`}>{item.checked ? "✓" : ""}</button><span className="shopping-item-name">{item.name}</span><span className="shopping-quantity">{item.quantity}</span><button className="delete-button row-delete" aria-label={`Remove ${item.name}`} onClick={onRemove}>×</button></div>;
}
