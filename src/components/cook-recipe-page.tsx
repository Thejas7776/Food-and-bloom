"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { CookMode } from "@/components/cook-mode";
import { initialRecipes } from "@/lib/app-data";
import type { Recipe } from "@/lib/app-data";
import { usePersistentState } from "@/lib/use-persistent-state";

export function CookRecipePage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [recipes] = usePersistentState<Recipe[]>("mise-bloom-recipes", initialRecipes);
  const recipe = recipes.find((item) => item.id === id);

  if (!recipe) {
    return <section className="empty-state"><span>📖</span><h2>Recipe not found</h2><p>It may have been removed from your recipe box.</p><Link className="primary-button" href="/recipes">Back to recipes</Link></section>;
  }

  return <><div className="page-heading"><div><p className="eyebrow">YOUR KITCHEN, ONE STEP AT A TIME</p><h1>Let’s cook</h1><p className="heading-subtitle">Finish the steps to add this dish to your Kitchen Journal.</p></div><Link className="outline-button back-to-recipes" href="/recipes">← Recipe box</Link></div><CookMode recipe={recipe} onClose={() => router.push("/recipes")} /></>;
}
