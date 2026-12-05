# Meal planner

A week of meals is easy to picture and hard to shop for. This app keeps the plan in one place and builds the grocery list from the recipes you chose.

**Live demo:** https://meal-planner-rho-ecru.vercel.app

![Meal planner](docs/board.png)

## Stack

- [React](https://react.dev/) for the interface
- [Next.js](https://nextjs.org/) for the route and the production build
- [TypeScript](https://www.typescriptlang.org/) for the plan and the recipes

The recipes you add are stored in this browser. The catalog starts empty, and Load sample recipes fills in a starter set. There is no account and no server.

## How the grocery list is built

The list is not typed in. `buildGroceryList` in `src/grocery.ts` walks the week, looks up each chosen recipe, and adds that recipe's ingredients. Ingredients that share a name and a unit are summed. Rice from three dinners becomes one line, and the line names the recipes it came from. Change a meal and the list changes with it.

The plan is stored under `meal-planner.week`. Recipes are stored under `meal-planner.recipes`. Edit a recipe and every meal that uses it picks up the new ingredients.

## Run it

```bash
npm install
npm run dev
```

Open the URL Next prints, usually http://localhost:3000.
