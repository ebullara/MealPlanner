# Learn React and TypeScript from this meal planner

You already know JavaScript: values, functions, events, arrays, and the DOM. This app adds two things.

React calls your functions again when data changes, then updates the page to match what they return. You describe the screen; you do not find nodes and edit their text.

TypeScript describes the shapes of the data those functions pass around, then checks the calls before the browser runs them.

Read the files in this order. After each section, run the app and try the exercise before moving on.

```bash
npm install
npm run dev
```

Use the URL printed by Next.js. Port 3000 may already be in use, so the app may start on 3001. Type errors show in the editor and from `npm run typecheck`.

## 1. Next.js owns the document

Open `src/app/layout.tsx` and `src/app/page.tsx`.

`layout.tsx` is the HTML document. Next renders `<html>` and `<body>` and places the page inside `{children}`. `page.tsx` is the `/` route. It returns the planner.

Open `src/Planner.tsx`. It begins with `'use client'` because the planner uses browser state, effects, and event handlers. The route can be rendered on the server, but `localStorage` is not available there.

The planner starts with an empty plan and recipe list. Its first `useEffect` reads saved data in the browser and sets `ready`. A second effect writes changes only after `ready` is true. That gate prevents the server's initial empty values from overwriting saved data.

**Exercise.** Change the title in `src/app/layout.tsx`, save, and look at the browser tab. Then put it back. Next refreshes the page for you.

## 2. The data model is the TypeScript

Open `src/recipes.ts`. Start with the types near the top.

`DayId` and `SlotId` come from the ids in the `DAYS` and `SLOTS` arrays. Because those arrays use `as const`, TypeScript keeps the exact strings. The week has seven known day keys and three known meal keys.

An `Ingredient` has an item name, numeric amount, and unit. A `Recipe` has an id, name, and ingredient array. A `WeekPlan` maps every day and meal slot to either a recipe id or `null`.

The arrays and types work together. For example, `UNITS` provides the options for the recipe form, while `Ingredient.unit` holds the selected unit as a string.

The `isRecipe` and `isWeekPlan` functions are type predicates. Saved JSON starts as unknown data; these checks make sure it has the expected shape before the app trusts it. `isRecipe` checks ingredients too, including that amounts are finite numbers.

**Exercise.** In `samplePlan()`, change one meal's recipe id to `'missing-recipe'`. Run `npm run typecheck`: the value is still a string, so it typechecks. Load that sample week in the browser and notice that the planner checks whether every referenced recipe exists before replacing your week. Undo the change afterward.

## 3. Components receive data and callbacks

Open `src/components/Week.tsx`.

`Week` receives a plan, recipes, days, meal slots, and callbacks in `WeekProps`. The parent, `Planner`, owns the actual plan and decides what happens when a meal changes. `Week` renders the controls and calls `onAssign`.

The nested `.map()` calls are ordinary array methods. `key={day.id}` and `key={slot.id}` give React stable identities for the rendered lists. Use ids rather than array indexes when an item can move or be removed.

Open `src/components/RecipeBook.tsx` next. It receives the recipe list and callbacks such as `onSave`, `onRemove`, and `onReorder`. The recipe book handles the form and drag interaction, while `Planner` updates the shared recipe data. That same list supplies the week dropdowns and grocery calculation.

**Exercise.** In the meal dropdown, append `' — selected'` to the chosen recipe's displayed option text. Reload, check that the recipe names still appear in the list, then revert it. You changed rendered text; the recipe data did not change.

## 4. State is the data that causes a re-run

In `src/Planner.tsx`, `useState` holds the plan, recipes, and `ready` flag. Calling a setter schedules another render. Reassigning a local variable would not tell React to update the page.

When an update depends on the previous value, use the function form:

```ts
setRecipes((current) => [...current, recipe]);
```

That callback receives the latest state. Copy arrays and objects when updating them; do not mutate the existing state in place.

Some values are computed from state rather than stored as additional state:

- `meals` is counted from the week plan.
- `groceries` is derived from the plan and the recipes.
- The recipe being edited is found from `recipes` and `editingId` inside `RecipeBook`.

The grocery list is not an independent set of data that needs syncing. Change the recipe or a meal assignment, and the next render derives the list again.

**Exercise.** Add a short line in the page header showing how many recipes are in the catalog using `recipes.length`. Load samples and confirm the number changes. Do not add another `useState`: the count is already available from state.

## 5. Derived data: turning the week into groceries

Open `src/grocery.ts`.

`buildGroceryList(plan, recipes)` walks the days and meal slots. For each chosen recipe, it adds the recipe's ingredients to a `Map`. The key combines a lowercased item name and unit, so matching items with the same unit are combined. Their amounts are summed, and the recipe names are collected for display.

The final lines are sorted by item name with case-insensitive comparison. Different units stay on separate lines: a cup of an ingredient is not added to a count of that ingredient.

Back in `Planner.tsx`, `useMemo` caches this calculation until `plan` or `recipes` changes. The memo is an optimization; those two values remain the source of truth.

**Exercise.** In `buildGroceryList`, temporarily change the sort to reverse the item order. Open the app, assign a different meal, and see the grocery list update in reverse order. Restore the original sorting afterward.

## 6. Events, forms, and editing

In `RecipeBook.tsx`, the recipe form uses `FormEvent<HTMLFormElement>` for submission. `preventDefault()` stops the browser's normal page reload. The form checks that the recipe has a name and at least one named ingredient with a positive amount before calling `onSave`.

A recipe draft has an id field. When a new recipe is saved, `handleSave` gives it an id with `crypto.randomUUID()`. When editing, it keeps the existing id so week slots continue pointing to that recipe.

The form owns temporary input state while you type. The saved recipe array still belongs to `Planner`. Ingredient rows are sorted when the form opens, on request, and when saved; they do not jump around after every keystroke.

The ingredient field derives suggestions from ingredient names already in the recipe catalog. Its event handlers control when suggestions open and close, and selecting one uses `onMouseDown` so the input blur does not hide the suggestion before the click is applied.

**Exercise.** Temporarily change the recipe name passed to `onSave` to `name.toUpperCase()`. Edit a recipe, save it, and confirm the new name appears in the recipe list and week dropdown. Revert the code, then reload to see that saved recipes are loaded from the browser.

## 7. Browser storage is the boundary

Open `src/storage.ts`.

The planner stores the week under `meal-planner.week` and recipes under `meal-planner.recipes`. The load functions handle missing or invalid JSON by returning an empty plan or recipe list. Parsed values are checked before use.

When a recipe is removed, `withoutMissingRecipes` clears any meal slots that point to an id no longer in the catalog. This keeps the week and recipe list consistent. The recipe list's order is stored too, so dragging recipes changes the order used by the dropdowns.

Browser tabs share localStorage, but each tab has its own in-memory React state. If two tabs are open and one has stale data, reload the stale tab before investigating a storage mismatch.

**Exercise.** Open the app in two tabs. In one tab, change a meal and reload the other tab. Notice that the second tab reads the latest saved values on reload. Close the extra tab afterward.

## What to ignore for now

This app has one route, `/`, and no account, server database, or global state library. Recipes and the week live in browser localStorage. The grocery list is calculated from them.

When you review other React code, ask three questions:

1. What state does this component own, and what is computed from that state?
2. Which child components receive data, and which callbacks can change it?
3. Where does outside data enter, and where is it checked before the app uses it?

