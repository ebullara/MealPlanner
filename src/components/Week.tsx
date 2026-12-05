'use client';

import { useState } from 'react';
import type { DayId, Recipe, SlotId, WeekPlan } from '../recipes';

type Day = { id: DayId; label: string };
type Slot = { id: SlotId; label: string };

// The parent supplies the plan and callbacks; this component only renders and reports choices.
type WeekProps = {
  plan: WeekPlan;
  recipes: Recipe[];
  days: readonly Day[];
  slots: readonly Slot[];
  mealCount: number;
  onAssign: (day: DayId, slot: SlotId, recipeId: string) => void;
  onLoadSample: () => void;
  onClear: () => void;
};

export default function Week({ plan, recipes, days, slots, mealCount, onAssign, onLoadSample, onClear }: WeekProps) {
  const [open, setOpen] = useState(false);

  return (
    <section className={open ? 'panel week-panel' : 'panel week-panel panel-collapsed'}>
      <header className="panel-head">
        <button
          type="button"
          className="panel-toggle"
          aria-expanded={open}
          onClick={() => setOpen((current) => !current)}
        >
          <span>
            <h2>Week</h2>
            <p>{mealCount === 1 ? '1 meal' : `${mealCount} meals`}</p>
          </span>
          <span className="panel-toggle-label">{open ? 'Hide' : 'Show'}</span>
        </button>
        {open ? (
          <div className="recipe-actions">
            <button type="button" className="button" onClick={onLoadSample}>
              Load a sample week
            </button>
            <button type="button" className="button button-secondary" onClick={onClear}>
              Clear week
            </button>
          </div>
        ) : null}
      </header>
      {open ? (
    <div className="week">
      {days.map((day) => (
        <section key={day.id} className="day" aria-label={day.label}>
          <h2>{day.label}</h2>
          {slots.map((slot) => {
            // Find the selected recipe for its ingredient count; the plan stores only its id.
            const chosen = recipes.find((recipe) => recipe.id === plan[day.id][slot.id]) ?? null;
            return (
              <label key={slot.id} className="slot">
                {slot.label}
                <select
                  value={plan[day.id][slot.id] ?? ''}
                  onChange={(event) => onAssign(day.id, slot.id, event.target.value)}
                >
                  <option value="">Choose a recipe</option>
                  {recipes.map((recipe) => (
                    <option key={recipe.id} value={recipe.id}>
                      {recipe.name}
                    </option>
                  ))}
                </select>
                <span className="slot-meta">
                  {chosen ? `${chosen.ingredients.length} ingredients` : 'Nothing planned'}
                </span>
              </label>
            );
          })}
        </section>
      ))}
    </div>
      ) : null}
    </section>
  );
}
