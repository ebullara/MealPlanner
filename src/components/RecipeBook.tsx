'use client';

import { useState, type FormEvent } from 'react';
import { STARTER_RECIPES, UNITS, emptyIngredient, type Ingredient, type Recipe } from '../recipes';
import type { ConfirmOptions } from './PromptDialog';

type RecipeBookProps = {
  recipes: Recipe[];
  onSave: (recipe: Recipe) => void;
  onRemove: (id: string) => void;
  onLoadSamples: () => void;
  onClear: () => void;
  onReorder: (fromId: string, toId: string) => void;
  onConfirm: (options: ConfirmOptions) => Promise<boolean>;
};

type Draft = {
  id: string;
  name: string;
  ingredients: Ingredient[];
};

export default function RecipeBook({ recipes, onSave, onRemove, onLoadSamples, onClear, onReorder, onConfirm }: RecipeBookProps) {
  const [open, setOpen] = useState(false);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dropId, setDropId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  // Keep the selected recipe itself derived from the shared list and the local editing id.
  const editing = recipes.find((recipe) => recipe.id === editingId) ?? null;

  // Keep the existing id on edits so meal slots still refer to this recipe; new recipes get a fresh id.
  function handleSave(next: Draft) {
    onSave({
      id: next.id || crypto.randomUUID(),
      name: next.name.trim(),
      ingredients: next.ingredients.map((ingredient) => ({
        ...ingredient,
        item: ingredient.item.trim(),
      })),
    });
    setCreating(false);
    setEditingId(null);
  }

  async function handleRemove(id: string) {
    const recipe = recipes.find((item) => item.id === id);
    if (!recipe) return;
    const confirmed = await onConfirm({
      title: `Remove ${recipe.name}?`,
      message: 'Meals using it will be cleared.',
      confirmLabel: 'Remove',
      danger: true,
    });
    if (!confirmed) return;
    if (editingId === id) setEditingId(null);
    onRemove(id);
  }

  return (
    <section className={open ? 'panel recipes' : 'panel recipes panel-collapsed'}>
      <header className="panel-head">
        <button
          type="button"
          className="panel-toggle"
          aria-expanded={open}
          onClick={() => setOpen((current) => !current)}
        >
          <span>
            <h2>Recipes</h2>
            <p>{recipes.length === 1 ? '1 recipe' : `${recipes.length} recipes`}</p>
          </span>
          <span className="panel-toggle-label">{open ? 'Hide' : 'Show'}</span>
        </button>
        {open ? (
        <div className="recipe-actions">
          <button
            type="button"
            className="button button-secondary"
            onClick={onLoadSamples}
            disabled={STARTER_RECIPES.every((recipe) => recipes.some((item) => item.id === recipe.id))}
          >
            Load samples
          </button>
          <button
            type="button"
            className="button button-secondary"
            onClick={async () => {
              if (recipes.length === 0) return;
              const confirmed = await onConfirm({
                title: 'Clear every recipe?',
                message: 'Meals using them will be cleared.',
                confirmLabel: 'Clear recipes',
                danger: true,
              });
              if (!confirmed) return;
              setCreating(false);
              setEditingId(null);
              onClear();
            }}
            disabled={recipes.length === 0}
          >
            Clear
          </button>
          <button
            type="button"
            className="button"
            onClick={() => {
              setOpen(true);
              setEditingId(null);
              setCreating(true);
            }}
          >
            New
          </button>
        </div>
        ) : null}
      </header>

      {open ? (
      <>
      {creating ? (
        <RecipeForm
          key="new"
          draft={{ id: '', name: '', ingredients: [emptyIngredient()] }}
          knownItems={ingredientNames(recipes)}
          onSave={handleSave}
          onCancel={() => setCreating(false)}
        />
      ) : null}

      {recipes.length === 0 ? <p className="recipes-empty">No recipes yet.</p> : null}

      <ul className="recipe-list">
        {recipes.map((recipe) => {
          const rowClass = [
            draggingId === recipe.id ? 'dragging' : '',
            dropId === recipe.id ? 'drag-over' : '',
            editingId === recipe.id ? 'editing' : '',
          ].filter(Boolean).join(' ') || undefined;
          return (
          <li
            key={recipe.id}
            className={rowClass}
            onDragOver={(event) => {
              event.preventDefault();
              if (draggingId && draggingId !== recipe.id) setDropId(recipe.id);
            }}
            onDragLeave={() => setDropId((current) => (current === recipe.id ? null : current))}
            onDrop={(event) => {
              event.preventDefault();
              if (draggingId) onReorder(draggingId, recipe.id);
              setDraggingId(null);
              setDropId(null);
            }}
          >
            {editingId === recipe.id && editing ? (
              <RecipeForm
                key={recipe.id}
                draft={editing}
                knownItems={ingredientNames(recipes)}
                onSave={handleSave}
                onCancel={() => setEditingId(null)}
              />
            ) : (
            <>
            <button
              type="button"
              className="drag-handle"
              draggable
              aria-label={`Drag ${recipe.name}`}
              onDragStart={(event) => {
                event.dataTransfer.setData('text/plain', recipe.id);
                event.dataTransfer.effectAllowed = 'move';
                setDraggingId(recipe.id);
              }}
              onDragEnd={() => {
                setDraggingId(null);
                setDropId(null);
              }}
            >
              ::
            </button>
            <div>
              <strong>{recipe.name}</strong>
              <span>
                {recipe.ingredients.length === 1
                  ? '1 ingredient'
                  : `${recipe.ingredients.length} ingredients`}
              </span>
            </div>
            <div className="recipe-actions">
              <button type="button" onClick={() => { setCreating(false); setEditingId(recipe.id); }}>
                Edit
              </button>
              <button type="button" className="danger" onClick={() => handleRemove(recipe.id)}>
                Remove
              </button>
            </div>
            </>
            )}
          </li>
          );
        })}
      </ul>
      </>
      ) : null}
    </section>
  );
}

// Return a sorted copy so editing does not mutate the current form state.
function sortIngredients(ingredients: Ingredient[]): Ingredient[] {
  return [...ingredients].sort((a, b) => a.item.localeCompare(b.item, undefined, { sensitivity: 'base' }));
}

// Suggestions are unique across recipes and compared case-insensitively.
function ingredientNames(recipes: Recipe[]): string[] {
  const seen = new Set<string>();
  const names: string[] = [];
  for (const recipe of recipes) {
    for (const ingredient of recipe.ingredients) {
      const name = ingredient.item.trim();
      const key = name.toLowerCase();
      if (!name || seen.has(key)) continue;
      seen.add(key);
      names.push(name);
    }
  }
  return names.sort((a, b) => a.localeCompare(b));
}

function IngredientField({
  value,
  knownItems,
  onChange,
}: {
  value: string;
  knownItems: string[];
  onChange: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const query = value.trim().toLowerCase();
  const matches = query
    ? knownItems.filter((item) => item.toLowerCase().includes(query) && item.toLowerCase() !== query).slice(0, 8)
    : [];

  return (
    <label className="ingredient-field">
      Ingredient
      <input
        value={value}
        role="combobox"
        aria-expanded={open && matches.length > 0}
        aria-autocomplete="list"
        onChange={(event) => {
          onChange(event.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
      />
      {open && matches.length > 0 ? (
        <ul className="suggestions" role="listbox">
          {matches.map((item) => (
            <li key={item}>
              {/* Keep focus long enough to choose a suggestion before the input's blur handler closes it. */}
              <button
                type="button"
                role="option"
                onMouseDown={(event) => {
                  event.preventDefault();
                  onChange(item);
                  setOpen(false);
                }}
              >
                {item}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </label>
  );
}

function RecipeForm({
  draft,
  knownItems,
  onSave,
  onCancel,
}: {
  draft: Draft;
  knownItems: string[];
  onSave: (draft: Draft) => void;
  onCancel: () => void;
}) {
  const [values, setValues] = useState(() => ({
    ...draft,
    ingredients: sortIngredients(draft.ingredients),
  }));
  const [error, setError] = useState('');

  // Replace one ingredient in a copied array; other rows keep their current values.
  function updateIngredient(index: number, patch: Partial<Ingredient>) {
    setValues((current) => ({
      ...current,
      ingredients: current.ingredients.map((ingredient, itemIndex) => (
        itemIndex === index ? { ...ingredient, ...patch } : ingredient
      )),
    }));
  }

  // Validate the temporary form values before asking the parent to save the recipe.
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = values.name.trim();
    const ingredients = values.ingredients.filter((ingredient) => ingredient.item.trim());
    if (!name) {
      setError('Name the recipe.');
      return;
    }
    if (ingredients.length === 0 || ingredients.some((ingredient) => ingredient.amount <= 0)) {
      setError('Add at least one ingredient with an amount greater than zero.');
      return;
    }
    setError('');
    onSave({ ...values, name, ingredients: sortIngredients(ingredients) });
  }

  return (
    <form className="recipe-form" onSubmit={handleSubmit}>
      <label>
        Name
        <input
          value={values.name}
          onChange={(event) => setValues((current) => ({ ...current, name: event.target.value }))}
          required
        />
      </label>
      <div className="ingredient-rows">
        {values.ingredients.map((ingredient, index) => (
          <div key={index} className="ingredient-row">
            <IngredientField
              value={ingredient.item}
              knownItems={knownItems}
              onChange={(item) => updateIngredient(index, { item })}
            />
            <label>
              Amount
              <input
                type="number"
                min="0"
                step="0.25"
                value={ingredient.amount}
                onChange={(event) => updateIngredient(index, { amount: Number(event.target.value) })}
              />
            </label>
            <label>
              Unit
              <select
                value={ingredient.unit}
                onChange={(event) => updateIngredient(index, { unit: event.target.value })}
              >
                {UNITS.map((unit) => (
                  <option key={unit} value={unit}>{unit}</option>
                ))}
              </select>
            </label>
            <button
              type="button"
              className="danger"
              onClick={() => setValues((current) => ({
                ...current,
                ingredients: current.ingredients.filter((_, itemIndex) => itemIndex !== index),
              }))}
            >
              Remove
            </button>
          </div>
        ))}
      </div>
      <div className="form-actions">
        <button
          type="button"
          className="button button-secondary"
          onClick={() => setValues((current) => ({
            ...current,
            ingredients: sortIngredients(current.ingredients),
          }))}
        >
          Sort ingredients
        </button>
        <button
          type="button"
          className="button button-secondary"
          onClick={() => setValues((current) => ({
            ...current,
            ingredients: [...current.ingredients, emptyIngredient()],
          }))}
        >
          Add ingredient
        </button>
      </div>
      {error ? <p className="form-error">{error}</p> : null}
      <div className="form-actions">
        <button type="submit" className="button">{values.id ? 'Save recipe' : 'Add recipe'}</button>
        <button type="button" className="button button-secondary" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}
