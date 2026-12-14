"use client";

import Link from "next/link";
import { useMemo } from "react";
import { initialPantry, initialRecipes } from "@/lib/app-data";
import type { PantryItem, Recipe } from "@/lib/app-data";
import { usePersistentState } from "@/lib/use-persistent-state";

type QuestState = {
  completed: string[];
  rescued: number;
  points: number;
  activity: { id: string; label: string; date: string }[];
};

const initialQuests: QuestState = { completed: [], rescued: 0, points: 0, activity: [] };

export function KitchenQuestPage() {
  const [pantry, setPantry] = usePersistentState<PantryItem[]>("pantrypal-pantry", initialPantry);
  const [recipes] = usePersistentState<Recipe[]>("mise-bloom-recipes", initialRecipes);
  const [quest, setQuest] = usePersistentState<QuestState>("pantrypal-quests", initialQuests);
  const freshItem = pantry.find((item) => item.status === "EXPIRING");
  const pantryRecipe = useMemo(() => recipes.find((recipe) =>
    recipe.ingredients.filter((ingredient) =>
      pantry.some((item) => item.name.toLowerCase().includes(ingredient) || ingredient.includes(item.name.toLowerCase())),
    ).length >= 3,
  ), [pantry, recipes]);
  const quests = [
    { id: "fresh-rescue", title: "Give something fresh a second act", description: freshItem ? `Cook with ${freshItem.name} before it fades.` : "Add a use-soon ingredient to your pantry to unlock this quest.", points: 30, kind: "rescue", icon: "🥬", color: "mint", action: freshItem ? `I cooked the ${freshItem.name}` : "Quest locked", disabled: !freshItem },
    { id: "pantry-remix", title: "Make a pantry-first meal", description: pantryRecipe ? `${pantryRecipe.name} already matches ingredients you have.` : "Add a few ingredients to unlock a pantry-matched recipe.", points: 20, kind: "cook", icon: "🍲", color: "peach", action: pantryRecipe ? "Log this kitchen win" : "Quest locked", disabled: !pantryRecipe },
    { id: "plan-ahead", title: "Make tomorrow easier", description: "Plan one meal now and thank yourself later.", points: 10, kind: "plan", icon: "📅", color: "lavender", action: "Plan a meal", disabled: false },
  ];

  function complete(questId: string, label: string, points: number, kind: string) {
    if (kind === "plan") return;
    if (quest.completed.includes(questId)) return;
    const date = new Date().toLocaleDateString(undefined, { month: "short", day: "numeric" });
    if (kind === "rescue" && freshItem) {
      setPantry((items) => items.filter((item) => item.id !== freshItem.id));
    }
    setQuest((current) => ({
      completed: [...current.completed, questId],
      rescued: current.rescued + (kind === "rescue" ? 1 : 0),
      points: current.points + points,
      activity: [{ id: `${Date.now()}-${questId}`, label, date }, ...current.activity].slice(0, 5),
    }));
  }

  return <>
    <div className="page-heading"><div><p className="eyebrow">SMALL WINS MAKE A LOVELY KITCHEN</p><h1>Your Kitchen Quest ✦</h1><p className="heading-subtitle">A little play, a little purpose, and a lot less food forgotten.</p></div><span className="week-label">YOUR KITCHEN, YOUR ADVENTURE</span></div>
    <section className="quest-hero"><div><span className="banner-kicker">WELCOME TO YOUR NEXT CHAPTER</span><h2>Make good things<br />happen in your kitchen.</h2><p>Pick up tiny missions, earn bloom points, and celebrate the food you put to good use.</p><span className="quest-level">✿ &nbsp;Fresh Start · Level 1</span></div><div className="quest-hero-art" aria-hidden="true"><span>🌱</span><i>✦</i><b>✿</b></div></section>
    <section className="quest-score-grid"><article><span className="quest-score-icon">✦</span><small>BLOOM POINTS</small><strong>{quest.points}</strong><span>Points earned</span></article><article><span className="quest-score-icon rescued">🥕</span><small>FOOD RESCUED</small><strong>{quest.rescued}</strong><span>{quest.rescued === 1 ? "ingredient put to use" : "ingredients put to use"}</span></article><article><span className="quest-score-icon completed">✓</span><small>QUESTS COMPLETE</small><strong>{quest.completed.length}<small> / {quests.length}</small></strong><span>Every small win counts</span></article></section>
    <div className="quest-content-grid"><section className="quest-list-section"><div className="quest-section-title"><div><p className="eyebrow">PICK YOUR NEXT LITTLE WIN</p><h2>Kitchen quests</h2></div><span>{quests.filter((item) => !quest.completed.includes(item.id) && !item.disabled).length} ready</span></div>{quests.map((item) => {const done = quest.completed.includes(item.id);return <article className={`quest-card ${done ? "completed" : ""}`} key={item.id}><span className={`quest-icon ${item.color}`}>{done ? "✓" : item.icon}</span><div className="quest-copy"><div className="quest-card-title"><h3>{item.title}</h3><span>+{item.points} pts</span></div><p>{done ? "Lovely work. That little kitchen win is yours." : item.description}</p></div>{item.kind === "plan" ? <Link className="quest-action" href="/meal-planner">{item.action} →</Link> : <button className={`quest-action ${done ? "done" : ""}`} disabled={done || item.disabled} onClick={() => complete(item.id, item.title, item.points, item.kind)}>{done ? "Completed ✓" : item.action}</button>}</article>;})}</section>
      <aside className="quest-side"><div className="quest-progress-card"><p className="eyebrow">YOUR BLOOM JOURNEY</p><h2>Every little bit adds up.</h2><p>Complete quests at your own pace. This is your kitchen, your kind of progress.</p><div className="progress-track"><i style={{ width: `${Math.min(quest.points / 100 * 100, 100)}%` }} /></div><div className="progress-caption"><span>Level 1 · Fresh Start</span><b>{quest.points} / 100 pts</b></div><div className="badge-row"><span className={quest.rescued > 0 ? "earned" : ""}>🥬<small>Food Rescuer</small></span><span className={quest.completed.length >= 2 ? "earned" : ""}>🍳<small>Pantry Chef</small></span><span className={quest.points >= 60 ? "earned" : ""}>✿<small>Bloom Maker</small></span></div></div><div className="quest-tip"><span>💡</span><div><b>Today’s gentle nudge</b><p>{freshItem ? `${freshItem.name} is asking to be the star of dinner.` : "Add expiry dates to your pantry to catch ingredients at their best."}</p><Link href="/pantry">Visit your pantry →</Link></div></div><div className="quest-activity"><p className="eyebrow">YOUR LITTLE WINS</p>{quest.activity.length ? quest.activity.map((item) => <div key={item.id}><span>✦</span><p>{item.label}<small>{item.date}</small></p></div>) : <p className="activity-empty">Your first kitchen win will show up here.</p>}</div></aside></div>
  </>;
}
