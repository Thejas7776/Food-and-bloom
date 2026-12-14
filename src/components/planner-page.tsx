"use client";

import { useMemo, useState } from "react";
import { createId, dayKey, initialMealPlan, initialRecipes } from "@/lib/app-data";
import type { PlannedMeal, Recipe } from "@/lib/app-data";
import { usePersistentState } from "@/lib/use-persistent-state";

export function PlannerPage() {
  const [meals, setMeals] = usePersistentState<PlannedMeal[]>("pantrypal-meal-plan", initialMealPlan);
  const [recipes] = usePersistentState<Recipe[]>("mise-bloom-recipes", initialRecipes);
  const [selectedDate, setSelectedDate] = useState(dayKey(0));
  const [selectedType, setSelectedType] = useState<PlannedMeal["type"]>("Dinner");
  const [selectedRecipe, setSelectedRecipe] = useState("");
  const days = useMemo(() => Array.from({ length: 7 }, (_, index) => {
    return {
      key: dayKey(index),
      name: index === 0 ? "Today" : index === 1 ? "Tomorrow" : `Day ${index + 1}`,
      number: index + 1,
    };
  }), []);

  function addMeal(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedRecipe.trim()) return;
    setMeals((current) => [...current, { id: createId(), date: selectedDate, type: selectedType, recipe: selectedRecipe }]);
    setSelectedRecipe("");
  }

  return <>
    <div className="page-heading"><div><p className="eyebrow">A PLAN THAT LEAVES ROOM FOR LIFE</p><h1>Make a little room for dinner</h1><p className="heading-subtitle">A few good ideas now make busy evenings easier later.</p></div><span className="week-label">✦ YOUR WEEK, YOUR WAY</span></div>
    <div className="planner-layout"><section className="panel calendar-panel"><div className="panel-heading"><div><p>THE WEEK AHEAD</p><h2>Your meal plan</h2></div><span className="week-of">Next 7 days</span></div><div className="week-grid">{days.map((day) => <button className={`day-cell ${selectedDate === day.key ? "selected" : ""}`} onClick={() => setSelectedDate(day.key)} key={day.key}><span>{day.name}</span><b>{day.number}</b><i>{meals.filter((meal) => meal.date === day.key).length} planned</i></button>)}</div><div className="meal-list"><div className="meal-list-heading"><h3>{days.find((day) => day.key === selectedDate)?.name ?? "Selected day"} <span>·</span> meals</h3><span>{meals.filter((meal) => meal.date === selectedDate).length} planned</span></div>{(["Breakfast", "Lunch", "Dinner"] as const).map((type) => {const meal = meals.find((entry) => entry.date === selectedDate && entry.type === type); return <div className="planned-meal-row" key={type}><span className={`meal-type-icon ${type.toLowerCase()}`}>{type === "Breakfast" ? "☀" : type === "Lunch" ? "☼" : "☾"}</span><span className="meal-type">{type}</span>{meal ? <><b>{meal.recipe}</b><button aria-label={`Remove ${meal.recipe}`} onClick={() => setMeals((current) => current.filter((entry) => entry.id !== meal.id))}>×</button></> : <span className="meal-open">Nothing planned <i>·</i> <button onClick={() => setSelectedType(type)}>Add an idea</button></span>}</div>;})}</div></section>
      <aside className="planner-aside"><div className="planner-illustration">📖<span>✿</span></div><p className="eyebrow">A FRIENDLY REMINDER</p><h2>Keep it flexible.</h2><p>Plan a saved recipe or type a fresh meal idea. Leftovers count as a plan, too.</p><form className="meal-add-form" onSubmit={addMeal}><label>Day<select value={selectedDate} onChange={(event) => setSelectedDate(event.target.value)}>{days.map((day) => <option value={day.key} key={day.key}>{day.name}, {day.number}</option>)}</select></label><label>Meal<select value={selectedType} onChange={(event) => setSelectedType(event.target.value as PlannedMeal["type"])}><option>Breakfast</option><option>Lunch</option><option>Dinner</option></select></label><label>Meal idea<input list="saved-recipes" placeholder="Type a meal or choose a saved recipe" value={selectedRecipe} onChange={(event) => setSelectedRecipe(event.target.value)} required /></label><datalist id="saved-recipes">{recipes.map((recipe) => <option value={recipe.name} key={recipe.id} />)}</datalist><button type="submit" className="primary-button">＋ Plan this meal</button></form></aside></div>
    <section className="planner-tip"><span>✦</span><p><b>Kitchen tip</b> Pick meals that share ingredients. Cook once, enjoy twice, waste a little less.</p><a href="/recipes">Find matching recipes →</a></section>
  </>;
}
