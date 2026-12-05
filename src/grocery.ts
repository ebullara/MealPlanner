import { DAYS, SLOTS, type Ingredient, type Recipe, type WeekPlan } from './recipes';

export type GroceryLine = Ingredient & {
  recipes: string[];
};

// Build groceries from the selected recipes instead of maintaining a second, separate list.
export function buildGroceryList(plan: WeekPlan, recipes: Recipe[]): GroceryLine[] {
  const totals = new Map<string, GroceryLine>();

  for (const day of DAYS) {
    for (const slot of SLOTS) {
      const recipe = recipes.find((item) => item.id === plan[day.id][slot.id]);
      if (!recipe) continue;
      addRecipe(totals, recipe);
    }
  }

  return [...totals.values()].sort((a, b) => a.item.localeCompare(b.item, undefined, { sensitivity: 'base' }));
}

function addRecipe(totals: Map<string, GroceryLine>, recipe: Recipe) {
  for (const ingredient of recipe.ingredients) {
    // Match names without regard to capitalization, but keep different units on separate lines.
    const key = `${ingredient.item.toLowerCase()}|${ingredient.unit}`;
    const existing = totals.get(key);
    if (!existing) {
      totals.set(key, { ...ingredient, recipes: [recipe.name] });
      continue;
    }
    existing.amount += ingredient.amount;
    if (!existing.recipes.includes(recipe.name)) {
      existing.recipes.push(recipe.name);
      existing.recipes.sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' }));
    }
  }
}

export function formatAmount(amount: number): string {
  const rounded = Math.round(amount * 100) / 100;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(2).replace(/0$/, '').replace(/\.0$/, '');
}

export function plannedMealCount(plan: WeekPlan): number {
  return DAYS.reduce((count, day) => {
    return count + SLOTS.filter((slot) => plan[day.id][slot.id]).length;
  }, 0);
}
