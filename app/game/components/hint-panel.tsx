"use client";

import type { RevealedHint } from "./types";

export function HintPanel({
  open,
  objectiveTitle,
  hintsRemaining,
  revealedHint,
  notice,
  disabled,
  onClose,
  onReveal,
}: {
  open: boolean;
  objectiveTitle: string;
  hintsRemaining: number;
  revealedHint: RevealedHint | null;
  notice: string | null;
  disabled: boolean;
  onClose: () => void;
  onReveal: () => void;
}) {
  return (
    <section
      aria-hidden={!open}
      aria-label="Hint panel"
      className={`game-hint-panel${open ? " is-open" : ""}`}
      id="game-hint-panel"
      inert={!open}
    >
      <header className="game-hint-panel-header">
        <div>
          <span>FIELD NOTES</span>
          <strong>{hintsRemaining} HINTS LEFT</strong>
        </div>
        <button
          aria-label="Close hint panel"
          className="game-hint-panel-close"
          onClick={onClose}
          type="button"
        >
          ×
        </button>
      </header>
      <p className="game-hint-objective">{objectiveTitle}</p>
      {revealedHint ? (
        <div
          className="game-hint-clue"
          key={`${revealedHint.objectiveId}-${revealedHint.step}`}
        >
          <span>CLUE {revealedHint.step}</span>
          <p>{revealedHint.text}</p>
        </div>
      ) : (
        <p className="game-hint-placeholder">
          Reveal a clue for your current objective.
        </p>
      )}
      {notice ? (
        <p className="game-hint-notice" role="status">
          {notice}
        </p>
      ) : null}
      {hintsRemaining === 0 ? (
        <p className="game-hint-exhausted">
          You have used all three hints for this playthrough.
        </p>
      ) : null}
      <button
        className="game-hint-reveal-button"
        disabled={disabled || hintsRemaining === 0}
        onClick={onReveal}
        type="button"
      >
        {hintsRemaining === 0 ? "NO HINTS LEFT" : "REVEAL NEXT CLUE"}
      </button>
    </section>
  );
}
