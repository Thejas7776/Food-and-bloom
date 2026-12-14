"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { createId, initialPantry, initialRecipes, initialShopping, recipeMatch } from "@/lib/app-data";
import type { PantryItem, Recipe, ShoppingItem } from "@/lib/app-data";
import { usePersistentState } from "@/lib/use-persistent-state";

export function RecipesPage() {
  const [pantry] = usePersistentState<PantryItem[]>("pantrypal-pantry", initialPantry);
  const [shopping, setShopping] = usePersistentState<ShoppingItem[]>("pantrypal-shopping", initialShopping);
  const [recipes, setRecipes] = usePersistentState<Recipe[]>("mise-bloom-recipes", initialRecipes);
  const [filter, setFilter] = useState<"all" | "saved">("all");
  const [saved, setSaved] = usePersistentState<string[]>("pantrypal-favorites", []);
  const [notice, setNotice] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [search, setSearch] = useState("");
  const matchingRecipes = useMemo(
    () => [...recipes].sort((a, b) => recipeMatch(b, pantry).owned.length - recipeMatch(a, pantry).owned.length),
    [pantry, recipes],
  );
  const shownRecipes = matchingRecipes.filter((recipe) =>
    (filter === "all" || saved.includes(recipe.id)) &&
    `${recipe.name} ${recipe.ingredients.join(" ")}`.toLowerCase().includes(search.toLowerCase()),
  );

  function addMissing(ingredients: string[]) {
    const existing = new Set(shopping.map((item) => item.name.toLowerCase()));
    const additions = ingredients
      .filter((ingredient) => !existing.has(ingredient.toLowerCase()))
      .map((name) => ({ id: createId(), name, quantity: "1", checked: false }));
    setShopping((current) => [...current, ...additions]);
    setNotice(additions.length
      ? `${additions.length} missing ingredient${additions.length === 1 ? "" : "s"} added to your shopping list.`
      : "You already have everything on your shopping list.");
    window.setTimeout(() => setNotice(""), 3200);
  }

  function createRecipe(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const name = String(formData.get("name") ?? "").trim();
    const description = String(formData.get("description") ?? "").trim();
    const ingredients = String(formData.get("ingredients") ?? "")
      .split(",").map((item) => item.trim()).filter(Boolean);
    const steps = String(formData.get("steps") ?? "")
      .split(/\r?\n/).map((step) => step.trim()).filter(Boolean);
    const time = Number(formData.get("time"));

    if (!name || ingredients.length === 0 || steps.length === 0 || !Number.isFinite(time) || time < 1) {
      setNotice("Add a name, ingredients, at least one step, and a valid cooking time.");
      return;
    }

    const recipe: Recipe = {
      id: createId(),
      name,
      description,
      ingredients,
      steps,
      time,
      emoji: "🍲",
      color: "mint",
      tags: ["Your recipe"],
    };
    setRecipes((current) => [recipe, ...current]);
    setFormOpen(false);
    setNotice(`${name} was added to your recipe box.`);
    window.setTimeout(() => setNotice(""), 3200);
  }

  return <>
    <div className="page-heading"><div><p className="eyebrow">YOUR KITCHEN, YOUR RECIPES</p><h1>Your recipe box</h1><p className="heading-subtitle">Save your own recipes, match ingredients, and cook along one step at a time.</p></div><button className="primary-button" onClick={() => setFormOpen((open) => !open)}>＋ Create recipe</button></div>
    <section className="recipe-hero"><div><span className="banner-kicker">THE RECIPE STUDIO</span><h2>Make it yours.<br />Cook it your way.</h2><p>Add family favorites or invent something new. Your recipes stay saved in this browser.</p></div><div className="recipe-hero-art" aria-hidden="true">📖<span>✦</span><i>✿</i></div></section>
    {notice && <p className="notice-banner" role="status">{notice}</p>}
    {formOpen && <form className="recipe-create-form" onSubmit={createRecipe}>
      <div className="form-heading"><div><p className="eyebrow">ADD TO YOUR COLLECTION</p><h2>Write down a recipe</h2></div><button type="button" className="close-button" aria-label="Close form" onClick={() => setFormOpen(false)}>×</button></div>
      <div className="recipe-form-grid">
        <label>Recipe name<input name="name" placeholder="What do you call it?" maxLength={80} required /></label>
        <label>Minutes<input name="time" type="number" min="1" max="1440" placeholder="30" required /></label>
        <label className="wide-field">A little about it<input name="description" placeholder="A short note to remember this dish" maxLength={180} /></label>
        <label className="wide-field">Ingredients <span className="field-hint">Separate each ingredient with a comma.</span><textarea name="ingredients" placeholder="eggs, spinach, olive oil" rows={2} required /></label>
        <label className="wide-field">Cooking steps <span className="field-hint">Write one step per line. Cook mode will guide you through them.</span><textarea name="steps" placeholder={"Wash and prepare the ingredients.\nCook everything together until ready."} rows={4} required /></label>
      </div>
      <button className="primary-button" type="submit">Save to my recipe box</button>
    </form>}
    <div className="recipe-toolbar"><div><h2>{filter === "saved" ? "Saved recipes" : "Your recipes"}</h2><p>{recipes.length ? "Your own collection, matched against your pantry." : "Your collection is ready for its first recipe."}</p></div><div className="recipe-toolbar-actions"><div className="search-box recipe-search"><span>⌕</span><input aria-label="Search recipes" placeholder="Search your recipes" value={search} onChange={(event) => setSearch(event.target.value)} /></div><div className="filter-pills"><button className={filter === "all" ? "selected" : ""} onClick={() => setFilter("all")}>All</button><button className={filter === "saved" ? "selected" : ""} onClick={() => setFilter("saved")}>♡ Saved</button></div></div></div>
    <section className="recipes-grid">{shownRecipes.map((recipe) => {
      const match = recipeMatch(recipe, pantry);
      const isSaved = saved.includes(recipe.id);
      return <article className="recipe-card" key={recipe.id}><div className={`recipe-card-art ${recipe.color}`}><span>{recipe.emoji}</span><button aria-label={isSaved ? `Unsave ${recipe.name}` : `Save ${recipe.name}`} className={`favorite-button ${isSaved ? "is-saved" : ""}`} onClick={() => setSaved((current) => isSaved ? current.filter((id) => id !== recipe.id) : [...current, recipe.id])}>{isSaved ? "♥" : "♡"}</button><span className="time-chip">◷ {recipe.time} min</span></div><div className="recipe-card-body"><div className="recipe-tags">{recipe.tags.map((tag) => <span key={tag}>{tag}</span>)}</div><h3>{recipe.name}</h3><p>{recipe.description || `${recipe.ingredients.length} ingredients, ready to make your own.`}</p><div className="match-meter"><div className="match-label"><strong>{match.owned.length} of {recipe.ingredients.length} ingredients ready</strong><span>{Math.round(match.owned.length / recipe.ingredients.length * 100)}%</span></div><div className="meter-track"><i style={{ width: `${match.owned.length / recipe.ingredients.length * 100}%` }} /></div></div><div className="missing-ingredients">{match.missing.length ? <span>Need: {match.missing.join(", ")}</span> : <span className="all-ready">You have everything. Let’s cook!</span>}</div><div className="recipe-card-actions"><button className="outline-button" onClick={() => addMissing(match.missing)}>＋ Shopping list</button><Link className="cook-button" href={`/cook/${recipe.id}`}>Cook along →</Link></div><button className="recipe-remove" onClick={() => setRecipes((current) => current.filter((entry) => entry.id !== recipe.id))}>Remove recipe</button></div></article>;
    })}{!shownRecipes.length && <div className="empty-state"><span>{filter === "saved" ? "♡" : "✎"}</span><h2>{filter === "saved" ? "No saved recipes yet" : recipes.length ? "No matching recipes" : "Your recipe box is empty"}</h2><p>{filter === "saved" ? "Tap a heart on a recipe to save it here." : recipes.length ? "Try another search, or add a new recipe." : "Add a favorite dish and it will be ready whenever you need it."}</p>{filter === "all" && !recipes.length && <button className="primary-button" onClick={() => setFormOpen(true)}>＋ Create your first recipe</button>}</div>}</section>
  </>;
}
