'use client';

import { useEffect, useMemo, useState } from 'react';
import { buildGroceryList, plannedMealCount } from './grocery';
import { DAYS, SLOTS, STARTER_RECIPES, emptyPlan, samplePlan, type DayId, type Recipe, type SlotId, type WeekPlan } from './recipes';
import { loadPlan, loadRecipes, savePlan, saveRecipes, withoutMissingRecipes } from './storage';
import GroceryList from './components/GroceryList';
import { usePrompt } from './components/PromptDialog';
import RecipeBook from './components/RecipeBook';
import Week from './components/Week';

// Planner owns the shared recipe list and week; child panels receive them as props.
export default function Planner() {
  const [plan, setPlan] = useState<WeekPlan>(emptyPlan);
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [ready, setReady] = useState(false);
  const { confirm, alert, dialog } = usePrompt();

  // Read browser storage after mount, then remove meal choices that point to missing recipes.
  useEffect(() => {
    const storedRecipes = loadRecipes();
    setRecipes(storedRecipes);
    setPlan(withoutMissingRecipes(loadPlan(), storedRecipes));
    setReady(true);
  }, []);

  // Wait until storage has loaded so the initial empty server state cannot overwrite it.
  useEffect(() => {
    if (!ready) return;
    savePlan(plan);
    saveRecipes(recipes);
  }, [plan, recipes, ready]);

  // These are calculated from state rather than stored separately, keeping the panels in sync.
  const meals = plannedMealCount(plan);
  const groceries = useMemo(() => buildGroceryList(plan, recipes), [plan, recipes]);

  // Add only starter ids that are not already present, preserving the user's recipes and order.
  function loadSampleRecipes() {
    setRecipes((current) => {
      const ids = new Set(current.map((recipe) => recipe.id));
      const additions = STARTER_RECIPES.filter((recipe) => !ids.has(recipe.id));
      return additions.length > 0 ? [...current, ...additions] : current;
    });
  }

  function saveRecipe(recipe: Recipe) {
    setRecipes((current) => {
      const exists = current.some((item) => item.id === recipe.id);
      return exists
        ? current.map((item) => (item.id === recipe.id ? recipe : item))
        : [recipe, ...current];
    });
  }

  function reorderRecipes(fromId: string, toId: string) {
    setRecipes((current) => {
      const from = current.findIndex((recipe) => recipe.id === fromId);
      const to = current.findIndex((recipe) => recipe.id === toId);
      if (from < 0 || to < 0 || from === to) return current;
      const next = [...current];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      return next;
    });
  }

  function clearRecipes() {
    setRecipes([]);
    setPlan((current) => withoutMissingRecipes(current, []));
  }

  function removeRecipe(id: string) {
    const remaining = recipes.filter((recipe) => recipe.id !== id);
    setRecipes(remaining);
    setPlan((current) => withoutMissingRecipes(current, remaining));
  }

  // The sample plan uses starter ids, so check the catalog before replacing the current week.
  async function loadSampleWeek() {
    const sample = samplePlan();
    const ids = new Set(recipes.map((recipe) => recipe.id));
    const missing = DAYS.some((day) => SLOTS.some((slot) => {
      const recipeId = sample[day.id][slot.id];
      return recipeId !== null && !ids.has(recipeId);
    }));
    if (missing) {
      await alert({
        title: 'Recipes needed',
        message: 'Load sample recipes before loading a sample week.',
      });
      return;
    }
    setPlan(sample);
  }

  function assign(day: DayId, slot: SlotId, recipeId: string) {
    setPlan((current) => ({
      ...current,
      [day]: { ...current[day], [slot]: recipeId || null },
    }));
  }

  if (!ready) {
    return (
      <div className="page">
        <p className="lede">Loading your week…</p>
      </div>
    );
  }

  return (
    <div className="page">
      {dialog}
      <header className="top">
        <div>
          <p className="eyebrow">This week</p>
          <h1>Meal planner</h1>
          <p className="lede">Choose a recipe for each meal. The grocery list is built from the week.</p>
        </div>
        <p className="count">
          <strong>{meals}</strong>
          <span>{meals === 1 ? 'meal planned' : 'meals planned'}</span>
        </p>
      </header>

      <div className="layout">
        <RecipeBook
          recipes={recipes}
          onSave={saveRecipe}
          onRemove={removeRecipe}
          onLoadSamples={loadSampleRecipes}
          onClear={clearRecipes}
          onReorder={reorderRecipes}
          onConfirm={confirm}
        />
        <Week
          plan={plan}
          recipes={recipes}
          days={DAYS}
          slots={SLOTS}
          mealCount={meals}
          onAssign={assign}
          onLoadSample={loadSampleWeek}
          onClear={() => setPlan(emptyPlan())}
        />
        <GroceryList lines={groceries} mealCount={meals} />
      </div>
    </div>
  );
}
