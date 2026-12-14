"use client";

import Link from "next/link";
import { initialPantry, initialRecipes, initialShopping, recipeMatch } from "@/lib/app-data";
import type { PantryItem, Recipe } from "@/lib/app-data";
import { usePersistentState } from "@/lib/use-persistent-state";

export function DashboardPage() {
  const [pantry] = usePersistentState<PantryItem[]>("pantrypal-pantry", initialPantry);
  const [shopping] = usePersistentState("pantrypal-shopping", initialShopping);
  const [recipes] = usePersistentState<Recipe[]>("mise-bloom-recipes", initialRecipes);
  const expiring = pantry.filter((item) => item.status === "EXPIRING");
  const featuredRecipe = [...recipes].sort(
    (first, second) => recipeMatch(second, pantry).owned.length - recipeMatch(first, pantry).owned.length,
  )[0];
  const featuredMatch = featuredRecipe ? recipeMatch(featuredRecipe, pantry) : null;

  return (
    <>
      <div className="page-heading">
        <div><p className="eyebrow">YOUR KITCHEN AT A GLANCE</p><h1>Welcome to your kitchen <span>✿</span></h1><p className="heading-subtitle">Your ingredients and ideas, all in one place.</p></div>
        <Link className="primary-button" href="/pantry"><span>＋</span> Add pantry item</Link>
      </div>

      <section className="welcome-banner">
        <div className="welcome-copy">
          <span className="banner-kicker">YOUR DAILY KITCHEN NOTE</span>
          <h2>Good food starts<br />with what you have.</h2>
          <p>Use your fresh ingredients first and let’s make something wonderful.</p>
          <Link className="banner-link" href="/recipes">Find your next favorite <span>→</span></Link>
        </div>
        <div className="banner-art" aria-hidden="true"><span className="art-sun">✦</span><span className="art-bowl">🥗</span><span className="art-leaf leaf-one">⌁</span><span className="art-leaf leaf-two">⌁</span></div>
        <div className="banner-note"><b>Less waste</b><span>more good things</span></div>
      </section>

      <section className="stats-grid">
        <article className="stat-card"><div className="stat-icon pantry">▤</div><div><span>In your pantry</span><strong>{pantry.length}<small> items</small></strong></div><small>Everything in its happy place</small><Link className="card-arrow" href="/pantry">↗</Link></article>
        <article className="stat-card"><div className="stat-icon expiring">◷</div><div><span>Use these soon</span><strong>{expiring.length}<small> items</small></strong></div><small>{expiring.length ? `${expiring[0].name} is ready for its encore` : "Nothing urgent right now"}</small><Link className="card-arrow" href="/pantry">↗</Link></article>
        <article className="stat-card"><div className="stat-icon shopping">🛒</div><div><span>On your list</span><strong>{shopping.filter((item) => !item.checked).length}<small> items</small></strong></div><small>One quick trip and you&apos;re set</small><Link className="card-arrow" href="/shopping">↗</Link></article>
      </section>

      <div className="dashboard-columns">
        <section className="panel recent-panel">
          <div className="panel-heading"><div><p>THE FRESH STUFF</p><h2>Use it while it’s lovely</h2></div><Link href="/pantry">See pantry <span>→</span></Link></div>
          {expiring.length ? <div className="fresh-list">{expiring.slice(0, 3).map((item) => <FreshItem item={item} key={item.id} />)}</div> : <div className="empty-note">{pantry.length ? "No ingredients marked to use soon." : "Your pantry is empty. Add an ingredient to get started."}</div>}
        </section>
        {featuredRecipe && featuredMatch ? <section className="recipe-feature">
          <div className="recipe-feature-top"><span>✦ FROM YOUR RECIPE BOX</span><span className="match-chip">{featuredMatch.owned.length}/{featuredRecipe.ingredients.length} ingredients</span></div>
          <div className="recipe-illustration">{featuredRecipe.emoji}<span>✦</span></div>
          <h2>{featuredRecipe.name}</h2><p>{featuredRecipe.description || "A favorite from your own recipe box."}</p>
          <div className="recipe-meta"><span>◷ {featuredRecipe.time} min</span><span>{featuredRecipe.tags[0]}</span></div>
          <Link href="/recipes" className="recipe-button">Open your recipe box <span>→</span></Link>
        </section> : <section className="recipe-feature recipe-empty">
          <div className="recipe-feature-top"><span>✦ YOUR RECIPE BOX</span></div>
          <div className="recipe-illustration">📖<span>✦</span></div>
          <h2>Save a recipe you love</h2><p>Add your own dishes and cook through them step by step.</p>
          <Link href="/recipes" className="recipe-button">Create your first recipe <span>→</span></Link>
        </section>}
      </div>

      <div className="section-title-row"><div><p className="eyebrow">YOUR LITTLE ROUTINES</p><h2>Make the week easier</h2></div></div>
      <div className="quick-links">
        <Link href="/recipes"><span className="quick-icon lavender">✳</span><span><b>Find a recipe</b><small>Cook from your pantry</small></span><i>→</i></Link>
        <Link href="/shopping"><span className="quick-icon peach">🛒</span><span><b>Build a shopping list</b><small>Remember the little things</small></span><i>→</i></Link>
        <Link href="/meal-planner"><span className="quick-icon mint">▦</span><span><b>Plan a few meals</b><small>Make busy days simpler</small></span><i>→</i></Link>
      </div>
      <Link href="/kitchen-quest" className="quest-teaser">
        <span className="quest-teaser-icon">✦</span>
        <span><b>Try a Kitchen Quest</b><small>Turn small kitchen wins into a feel-good streak.</small></span>
        <i>Explore your quests →</i>
      </Link>
    </>
  );
}

function FreshItem({ item }: { item: PantryItem }) {
  return <article className="fresh-item"><span className={`item-thumb ${item.category === "Dairy & eggs" ? "amber" : "green"}`}>{item.name.charAt(0)}</span><div><strong>{item.name}</strong><small>{item.quantity} · {item.category}</small></div><span className="fresh-date">{item.expiresAt ?? "Use soon"}</span><Link href="/recipes" aria-label={`Find recipes for ${item.name}`}>Cook with it →</Link></article>;
}
