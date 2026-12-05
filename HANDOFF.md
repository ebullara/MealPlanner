# Meal planner handoff

Use this file to continue work in a new chat. The app is a weekly meal planner at `C:\Users\ebull\Docs\MealPlanner`. Git remote is `https://github.com/ebullara/MealPlanner.git`, branch `main`. Do not commit or push unless the user asks. This repo is separate from JobTracker at `C:\Users\ebull\Docs\JobTracker`. Do not recreate or edit that project.

## What the app does

The user plans breakfast, lunch, and dinner for Monday–Sunday. The grocery list is derived from the chosen recipes. Recipes are created in the UI and stored in the browser. The catalog starts empty. There is no account and no server.

Dev server: `npm run dev` in this folder. Port 3000 is often taken by JobTracker, so this app is usually `http://localhost:3001`. Confirm the URL Next prints. `npm run typecheck` is `tsc --noEmit`.

After any UI, layout, or client-state change, verify it in the browser: open the app, click through the changed flow, and check the other panels that share the same data. A screenshot of one screen is not enough.

## Layout

Three panels sit in one row and share the same header: title, short count, and Show/Hide.

- Recipes, on the left, one vertical list. About 340px wide.
- Week, in the middle. Days are a two-column grid inside the panel.
- Grocery list, on the right, about 320px wide.

All three start collapsed. Show reveals the body. Hide closes it. Load a sample week and Clear week live inside the week panel and only show while that panel is open. Recipe actions (Load samples, Clear, New) live inside the recipes panel the same way.

Recipes and the grocery list scroll with the page. They are not sticky and do not have their own scrollbars. Under 900px the three panels stack.

## Recipes

- Drag the `::` handle to reorder. Order is the array order in React state, and that array is what gets saved.
- Meal dropdowns follow that order.
- New recipes use `crypto.randomUUID()` and are inserted at the front.
- Edit opens in the list row that was clicked (`li.editing` in `src/components/RecipeBook.tsx`). New still opens a form above the list. Checked in the browser: editing Lentil soup replaced that row, the recipes above it stayed put, Cancel restored the row, and New still opens an empty form above the list.
- Ingredient rows in the form are separate cards: name, then amount and unit, then Remove. They sort A–Z when the form opens, when Sort ingredients is clicked, and again on save. They do not reorder on each keystroke.
- The ingredient name field is a typeahead of existing names (case-insensitive, max 8, `onMouseDown` preventDefault so blur does not swallow the click).
- Remove and Clear recipes ask in an in-app dialog (`src/components/PromptDialog.tsx`), not `window.confirm`. Cancel is focused. Escape and the backdrop dismiss without changing data.
- Load sample week with a missing sample recipe id shows the same dialog: title “Recipes needed”, message “Load sample recipes before loading a sample week.”, button “Got it”. It does not change the plan.

## Data

`src/Planner.tsx` is the client owner of state.

- `meal-planner.recipes` and `meal-planner.week` in localStorage.
- Load only in `useEffect`, then set `ready`. Save only after `ready`, so the server render cannot overwrite stored data with an empty catalog.
- `loadRecipes` returns `[]` when the key is missing, invalid, or not an array. An empty array is valid.
- Removing a recipe, or clearing recipes, runs `withoutMissingRecipes`, which sets plan slots whose ids are gone to `null`.
- `isWeekPlan` accepts `null` or any non-empty string id. It does not require starter ids.
- `buildGroceryList(plan, recipes)` groups by item name plus unit, sums amounts, and sorts lines with `localeCompare` sensitivity `base`. Contributing recipe names on a line are sorted the same way. Unit `count` is omitted on the grocery line.
- `STARTER_RECIPES` in `src/recipes.ts` is the sample set (12 recipes, stable ids such as `oatmeal`, `omelet`). Load samples merges by id and is disabled when every starter id is already present. Sample week hardcodes those ids.

Two browser tabs share this localStorage. A stale tab can still hold the old React list and write it back over a cleared catalog. If the UI and storage disagree, reload the stale tab before debugging persistence.

This browser currently has the 12 sample recipes and a full sample week (21 meals, 30 grocery items). Panels start collapsed on each load. Do not clear that data unless the task requires it. If you must empty storage to test the sample-week dialog, copy both localStorage values first and restore them.

## Files

- `src/Planner.tsx` — week, recipes, load/save, sample week, grocery memo.
- `src/recipes.ts` — days, slots, units, starter recipes, `emptyPlan`, `samplePlan`, type guards.
- `src/grocery.ts` — grocery derivation.
- `src/storage.ts` — localStorage and `withoutMissingRecipes`.
- `src/components/RecipeBook.tsx` — list, drag, create, in-place edit.
- `src/components/Week.tsx` — collapsible week and day grid.
- `src/components/GroceryList.tsx` — collapsible grocery list.
- `src/components/PromptDialog.tsx` — `usePrompt().confirm` / `.alert` and the `<dialog>`.
- `src/styles.css` — warm paper theme. Shared panel chrome is `.panel`, `.panel-head`, `.panel-toggle`.
- `next.config.ts` — `turbopack.root` is this folder, `experimental.agentUpgrade` is false, and the export sets `agentRules: false` so Next does not regenerate `AGENTS.md`.

`README.md` still says “Load sample recipes”. The button label in the UI is “Load samples”. Recipe actions are “Load samples”, “Clear”, and “New”.

## Hydration badge

The dev overlay that points at `Planner.tsx` line 101 (“Loading your week…”) is the Cursor browser adding `data-cursor-ref` to that paragraph before React hydrates. The client/server diff is that attribute, not the meal data. The `ready` flag stays: the server cannot read localStorage. Do not remove the loading gate to hide the badge. A normal browser does not inject that attribute.

## Do not do unless asked

Commit, push, deploy to Vercel, add a screenshot, or change JobTracker. The user wants UI changes verified in the browser before they are called done.
