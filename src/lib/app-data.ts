export type PantryStatus = "GOOD" | "LOW" | "EXPIRING";

export type PantryItem = {
  id: string;
  name: string;
  category: string;
  quantity: string;
  status: PantryStatus;
  expiresAt?: string;
};

export type ShoppingItem = {
  id: string;
  name: string;
  quantity: string;
  checked: boolean;
};

export type PlannedMeal = {
  id: string;
  date: string;
  type: "Breakfast" | "Lunch" | "Dinner";
  recipe: string;
};

export type JournalEntry = {
  id: string;
  title: string;
  notes: string;
  cookedAt: string;
  rating: number;
};

export type Recipe = {
  id: string;
  name: string;
  description: string;
  ingredients: string[];
  steps: string[];
  time: number;
  emoji: string;
  color: string;
  tags: string[];
};

export const initialPantry: PantryItem[] = [];
export const initialShopping: ShoppingItem[] = [];
export const initialRecipes: Recipe[] = [];
export const initialMealPlan: PlannedMeal[] = [];
export const initialJournal: JournalEntry[] = [];

export function dayKey(offset = 0): string {
  return `day-${offset}`;
}

export function recipeMatch(recipe: Recipe, pantry: PantryItem[]) {
  const available = pantry.map((item) => item.name.toLowerCase());
  const owned = recipe.ingredients.filter((ingredient) =>
    available.some((item) => item.includes(ingredient) || ingredient.includes(item)),
  );
  return { owned, missing: recipe.ingredients.filter((ingredient) => !owned.includes(ingredient)) };
}

export function createId() {
  return globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}
