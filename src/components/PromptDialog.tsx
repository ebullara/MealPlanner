'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

export type ConfirmOptions = {
  title: string;
  message: string;
  confirmLabel: string;
  danger?: boolean;
};

export type AlertOptions = {
  title: string;
  message: string;
};

// Keep each pending dialog request with the function that must be resolved when it closes.
type Active =
  | { kind: 'confirm'; options: ConfirmOptions; resolve: (ok: boolean) => void }
  | { kind: 'alert'; options: AlertOptions; resolve: () => void };

// These promise-based helpers let callers wait for the user's answer in normal event code.
export function usePrompt() {
  const [active, setActive] = useState<Active | null>(null);
  const activeRef = useRef<Active | null>(null);

  const confirm = useCallback((options: ConfirmOptions) => {
    return new Promise<boolean>((resolve) => {
      const next: Active = { kind: 'confirm', options, resolve };
      activeRef.current = next;
      setActive(next);
    });
  }, []);

  const alert = useCallback((options: AlertOptions) => {
    return new Promise<void>((resolve) => {
      const next: Active = { kind: 'alert', options, resolve };
      activeRef.current = next;
      setActive(next);
    });
  }, []);

  // Resolve the waiting caller once, then clear the active dialog.
  function settle(ok: boolean) {
    const current = activeRef.current;
    if (!current) return;
    activeRef.current = null;
    setActive(null);
    if (current.kind === 'confirm') current.resolve(ok);
    else current.resolve();
  }

  const dialog = <PromptDialog active={active} onSettle={settle} />;

  return { confirm, alert, dialog };
}

function PromptDialog({ active, onSettle }: { active: Active | null; onSettle: (ok: boolean) => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const settled = useRef(false);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (active) {
      settled.current = false;
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [active]);

  function finish(ok: boolean) {
    if (settled.current) return;
    settled.current = true;
    onSettle(ok);
  }

  const title = active?.options.title ?? '';
  const message = active?.options.message ?? '';
  const confirming = active?.kind === 'confirm';

  return (
    <dialog
      ref={ref}
      className="app-dialog"
      aria-labelledby="prompt-title"
      aria-describedby="prompt-message"
      onKeyDown={(event) => {
        if (event.key !== 'Escape') return;
        event.preventDefault();
        finish(false);
      }}
      onCancel={(event) => {
        event.preventDefault();
        finish(false);
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) finish(false);
      }}
    >
      {active ? (
        <>
          <h2 id="prompt-title">{title}</h2>
          <p id="prompt-message">{message}</p>
          <div className="dialog-actions">
            {confirming ? (
              <button type="button" className="button button-secondary" onClick={() => finish(false)} autoFocus>
                Cancel
              </button>
            ) : null}
            <button
              type="button"
              className={confirming && active.options.danger ? 'button button-danger' : 'button'}
              onClick={() => finish(true)}
              autoFocus={!confirming}
            >
              {confirming ? active.options.confirmLabel : 'Got it'}
            </button>
          </div>
        </>
      ) : null}
    </dialog>
  );
}
