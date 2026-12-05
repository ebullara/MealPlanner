// These fixed lists drive the meal grid and also define its allowed TypeScript ids.
export const DAYS = [
  { id: 'mon', label: 'Monday' },
  { id: 'tue', label: 'Tuesday' },
  { id: 'wed', label: 'Wednesday' },
  { id: 'thu', label: 'Thursday' },
  { id: 'fri', label: 'Friday' },
  { id: 'sat', label: 'Saturday' },
  { id: 'sun', label: 'Sunday' },
] as const;

export const SLOTS = [
  { id: 'breakfast', label: 'Breakfast' },
  { id: 'lunch', label: 'Lunch' },
  { id: 'dinner', label: 'Dinner' },
] as const;

// Derive the exact key types from the lists above to keep data and UI options aligned.
export type DayId = (typeof DAYS)[number]['id'];
export type SlotId = (typeof SLOTS)[number]['id'];

// These shapes describe the data shared by the form, weekly plan, and grocery calculation.
export type Ingredient = {
  item: string;
  amount: number;
  unit: string;
};

export type Recipe = {
  id: string;
  name: string;
  ingredients: Ingredient[];
};

export type WeekPlan = Record<DayId, Record<SlotId, string | null>>;

export const UNITS = ['count', 'cup', 'tbsp', 'tsp', 'oz', 'lb', 'can', 'clove'] as const;

export const STARTER_RECIPES: Recipe[] = [
  {
    id: 'oatmeal',
    name: 'Berry oatmeal',
    ingredients: [
      { item: 'rolled oats', amount: 1, unit: 'cup' },
      { item: 'milk', amount: 1, unit: 'cup' },
      { item: 'berries', amount: 1, unit: 'cup' },
      { item: 'honey', amount: 1, unit: 'tbsp' },
    ],
  },
  {
    id: 'omelet',
    name: 'Spinach omelet',
    ingredients: [
      { item: 'eggs', amount: 3, unit: 'count' },
      { item: 'spinach', amount: 2, unit: 'cup' },
      { item: 'onion', amount: 0.5, unit: 'count' },
      { item: 'cheddar', amount: 0.5, unit: 'cup' },
    ],
  },
  {
    id: 'parfait',
    name: 'Yogurt parfait',
    ingredients: [
      { item: 'yogurt', amount: 1, unit: 'cup' },
      { item: 'berries', amount: 0.5, unit: 'cup' },
      { item: 'rolled oats', amount: 0.25, unit: 'cup' },
      { item: 'honey', amount: 1, unit: 'tbsp' },
    ],
  },
  {
    id: 'chickpea-salad',
    name: 'Chickpea salad',
    ingredients: [
      { item: 'chickpeas', amount: 1, unit: 'can' },
      { item: 'cucumber', amount: 1, unit: 'count' },
      { item: 'tomato', amount: 2, unit: 'count' },
      { item: 'olive oil', amount: 1, unit: 'tbsp' },
      { item: 'lemon', amount: 0.5, unit: 'count' },
    ],
  },
  {
    id: 'lentil-soup',
    name: 'Lentil soup',
    ingredients: [
      { item: 'lentils', amount: 1, unit: 'cup' },
      { item: 'carrot', amount: 2, unit: 'count' },
      { item: 'onion', amount: 1, unit: 'count' },
      { item: 'garlic', amount: 3, unit: 'clove' },
      { item: 'vegetable broth', amount: 4, unit: 'cup' },
    ],
  },
  {
    id: 'tacos',
    name: 'Black bean tacos',
    ingredients: [
      { item: 'tortillas', amount: 4, unit: 'count' },
      { item: 'black beans', amount: 1, unit: 'can' },
      { item: 'onion', amount: 0.5, unit: 'count' },
      { item: 'cheddar', amount: 0.5, unit: 'cup' },
      { item: 'salsa', amount: 0.5, unit: 'cup' },
    ],
  },
  {
    id: 'pasta',
    name: 'Tomato pasta',
    ingredients: [
      { item: 'pasta', amount: 12, unit: 'oz' },
      { item: 'tomato', amount: 4, unit: 'count' },
      { item: 'garlic', amount: 3, unit: 'clove' },
      { item: 'olive oil', amount: 2, unit: 'tbsp' },
    ],
  },
  {
    id: 'rice-bowl',
    name: 'Chicken rice bowl',
    ingredients: [
      { item: 'chicken breast', amount: 1, unit: 'lb' },
      { item: 'rice', amount: 1, unit: 'cup' },
      { item: 'broccoli', amount: 2, unit: 'cup' },
      { item: 'garlic', amount: 2, unit: 'clove' },
      { item: 'soy sauce', amount: 2, unit: 'tbsp' },
    ],
  },
  {
    id: 'stir-fry',
    name: 'Vegetable stir fry',
    ingredients: [
      { item: 'rice', amount: 1, unit: 'cup' },
      { item: 'broccoli', amount: 2, unit: 'cup' },
      { item: 'carrot', amount: 2, unit: 'count' },
      { item: 'garlic', amount: 2, unit: 'clove' },
      { item: 'soy sauce', amount: 2, unit: 'tbsp' },
    ],
  },
  {
    id: 'fried-rice',
    name: 'Egg fried rice',
    ingredients: [
      { item: 'rice', amount: 2, unit: 'cup' },
      { item: 'eggs', amount: 2, unit: 'count' },
      { item: 'onion', amount: 0.5, unit: 'count' },
      { item: 'soy sauce', amount: 1, unit: 'tbsp' },
    ],
  },
  {
    id: 'salmon',
    name: 'Salmon and potatoes',
    ingredients: [
      { item: 'salmon', amount: 1, unit: 'lb' },
      { item: 'potato', amount: 4, unit: 'count' },
      { item: 'olive oil', amount: 1, unit: 'tbsp' },
      { item: 'lemon', amount: 1, unit: 'count' },
    ],
  },
  {
    id: 'pancakes',
    name: 'Banana pancakes',
    ingredients: [
      { item: 'flour', amount: 1, unit: 'cup' },
      { item: 'banana', amount: 2, unit: 'count' },
      { item: 'eggs', amount: 2, unit: 'count' },
      { item: 'milk', amount: 0.75, unit: 'cup' },
    ],
  },
];

// A blank week has every day and meal slot present, with no recipe selected.
export function emptyPlan(): WeekPlan {
  return {
    mon: { breakfast: null, lunch: null, dinner: null },
    tue: { breakfast: null, lunch: null, dinner: null },
    wed: { breakfast: null, lunch: null, dinner: null },
    thu: { breakfast: null, lunch: null, dinner: null },
    fri: { breakfast: null, lunch: null, dinner: null },
    sat: { breakfast: null, lunch: null, dinner: null },
    sun: { breakfast: null, lunch: null, dinner: null },
  };
}

export function samplePlan(): WeekPlan {
  return {
    mon: { breakfast: 'oatmeal', lunch: 'chickpea-salad', dinner: 'pasta' },
    tue: { breakfast: 'omelet', lunch: 'lentil-soup', dinner: 'rice-bowl' },
    wed: { breakfast: 'parfait', lunch: 'chickpea-salad', dinner: 'stir-fry' },
    thu: { breakfast: 'oatmeal', lunch: 'lentil-soup', dinner: 'tacos' },
    fri: { breakfast: 'pancakes', lunch: 'tacos', dinner: 'salmon' },
    sat: { breakfast: 'omelet', lunch: 'chickpea-salad', dinner: 'fried-rice' },
    sun: { breakfast: 'parfait', lunch: 'pasta', dinner: 'stir-fry' },
  };
}

export function emptyIngredient(): Ingredient {
  return { item: '', amount: 1, unit: 'count' };
}

// Saved JSON is unknown until every recipe and ingredient has passed these checks.
export function isRecipe(value: unknown): value is Recipe {
  if (!value || typeof value !== 'object') return false;
  const recipe = value as Record<string, unknown>;
  return typeof recipe.id === 'string'
    && recipe.id.length > 0
    && typeof recipe.name === 'string'
    && Array.isArray(recipe.ingredients)
    && recipe.ingredients.every(isIngredient);
}

function isIngredient(value: unknown): value is Ingredient {
  if (!value || typeof value !== 'object') return false;
  const ingredient = value as Record<string, unknown>;
  return typeof ingredient.item === 'string'
    && typeof ingredient.amount === 'number'
    && Number.isFinite(ingredient.amount)
    && typeof ingredient.unit === 'string';
}

function isDayId(value: unknown): value is DayId {
  return DAYS.some((day) => day.id === value);
}

function isSlotId(value: unknown): value is SlotId {
  return SLOTS.some((slot) => slot.id === value);
}

// Check the nested day and meal keys before treating stored data as a complete week.
export function isWeekPlan(value: unknown): value is WeekPlan {
  if (!value || typeof value !== 'object') return false;
  const plan = value as Record<string, unknown>;
  return DAYS.every((day) => {
    const dayPlan = plan[day.id];
    if (!dayPlan || typeof dayPlan !== 'object') return false;
    const slots = dayPlan as Record<string, unknown>;
    return SLOTS.every((slot) => {
      const chosen = slots[slot.id];
      return chosen === null || (typeof chosen === 'string' && chosen.length > 0);
    });
  }) && Object.keys(plan).every(isDayId) && DAYS.every((day) => {
    const dayPlan = plan[day.id] as Record<string, unknown>;
    return Object.keys(dayPlan).every(isSlotId);
  });
}
