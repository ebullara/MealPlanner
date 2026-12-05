'use client';

import { useState } from 'react';
import { formatAmount, type GroceryLine } from '../grocery';

// The parent passes a grocery list already calculated from the current week and recipes.
type GroceryListProps = {
  lines: GroceryLine[];
  mealCount: number;
};

export default function GroceryList({ lines, mealCount }: GroceryListProps) {
  const [open, setOpen] = useState(false);
  const itemLabel = lines.length === 1 ? '1 item' : `${lines.length} items`;

  return (
    <aside className={open ? 'panel grocery' : 'panel grocery panel-collapsed'}>
      <header className="panel-head">
        <button
          type="button"
          className="panel-toggle"
          aria-expanded={open}
          onClick={() => setOpen((current) => !current)}
        >
          <span>
            <h2>Grocery list</h2>
            <p>{mealCount === 0 ? 'No meals planned' : `${itemLabel} from ${mealCount} meals`}</p>
          </span>
          <span className="panel-toggle-label">{open ? 'Hide' : 'Show'}</span>
        </button>
      </header>
      {open && lines.length === 0 ? (
        <p className="grocery-empty">Onions, rice, and eggs are added once, even when several recipes use them.</p>
      ) : null}
      {open && lines.length > 0 ? (
        <ul>
          {lines.map((line) => (
            <li key={`${line.item}|${line.unit}`}>
              <div>
                <strong>
                  {line.unit === 'count'
                    ? `${formatAmount(line.amount)} ${line.item}`
                    : `${formatAmount(line.amount)} ${line.unit} ${line.item}`}
                </strong>
                <span>{line.recipes.join(', ')}</span>
              </div>
            </li>
          ))}
        </ul>
      ) : null}
    </aside>
  );
}
