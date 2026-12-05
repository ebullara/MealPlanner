import { DAYS, SLOTS, emptyPlan, isRecipe, isWeekPlan, type Recipe, type WeekPlan } from './recipes';

// Keep the two saved values separate so each loader can validate its own data.
const PLAN_KEY = 'meal-planner.week';
const RECIPE_KEY = 'meal-planner.recipes';

// Parse stored JSON at the boundary and fall back to a valid empty plan if it is missing or malformed.
export function loadPlan(): WeekPlan {
  if (typeof window === 'undefined') return emptyPlan();
  try {
    const raw = localStorage.getItem(PLAN_KEY);
    if (!raw) return emptyPlan();
    const parsed: unknown = JSON.parse(raw);
    return isWeekPlan(parsed) ? parsed : emptyPlan();
  } catch {
    return emptyPlan();
  }
}

export function savePlan(plan: WeekPlan): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(PLAN_KEY, JSON.stringify(plan));
}

export function loadRecipes(): Recipe[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(RECIPE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isRecipe);
  } catch {
    return [];
  }
}

export function saveRecipes(recipes: Recipe[]): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(RECIPE_KEY, JSON.stringify(recipes));
}

// A meal may only keep an id that still exists in the recipe catalog.
export function withoutMissingRecipes(plan: WeekPlan, recipes: Recipe[]): WeekPlan {
  const ids = new Set(recipes.map((recipe) => recipe.id));
  const next = emptyPlan();
  for (const day of DAYS) {
    for (const slot of SLOTS) {
      const chosen = plan[day.id][slot.id];
      next[day.id][slot.id] = chosen && ids.has(chosen) ? chosen : null;
    }
  }
  return next;
}
