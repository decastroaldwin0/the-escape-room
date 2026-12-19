"use client";

import type { ReactNode } from "react";

export function PuzzleDialog({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  return (
    <div
      className="puzzle-overlay"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      role="presentation"
    >
      <section
        aria-labelledby="puzzle-dialog-title"
        aria-modal="true"
        className="puzzle-dialog"
        role="dialog"
      >
        <header className="puzzle-dialog-header">
          <div>
            <p className="puzzle-dialog-kicker">FACILITY SYSTEM</p>
            <h2 id="puzzle-dialog-title">{title}</h2>
          </div>
          <button
            aria-label="Close puzzle"
            className="puzzle-close-button"
            onClick={onClose}
            type="button"
          >
            CLOSE
          </button>
        </header>
        <div className="puzzle-dialog-content">{children}</div>
      </section>
    </div>
  );
}
