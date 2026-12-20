"use client";

import Link from "next/link";
import { HintPanel } from "./hint-panel";
import { BackIcon } from "./icons";
import type { RevealedHint } from "./types";

export function GameHeader({
  roomIndex,
  roomTitle,
  timerDisplay,
  isTimerWarning,
  gameplayLocked,
  hintsDisabled,
  hintsRemaining,
  hintPanelOpen,
  objectiveTitle,
  hintNotice,
  revealedHint,
  onToggleHintPanel,
  onCloseHintPanel,
  onRevealHint,
}: {
  roomIndex: number;
  roomTitle: string;
  timerDisplay: string;
  isTimerWarning: boolean;
  gameplayLocked: boolean;
  hintsDisabled: boolean;
  hintsRemaining: number;
  hintPanelOpen: boolean;
  objectiveTitle: string;
  hintNotice: string | null;
  revealedHint: RevealedHint | null;
  onToggleHintPanel: () => void;
  onCloseHintPanel: () => void;
  onRevealHint: () => void;
}) {
  return (
    <header className="game-header">
      <div className="game-header-main">
        <Link
          aria-disabled={gameplayLocked}
          aria-label="Return to main menu"
          className="game-back-link"
          href="/"
          onClick={(event) => {
            if (gameplayLocked) event.preventDefault();
          }}
          tabIndex={gameplayLocked ? -1 : undefined}
        >
          <BackIcon />
        </Link>
        <div className="game-room-meta">
          <p className="game-room-kicker">
            FACILITY ACCESS · ROOM {roomIndex + 1}
          </p>
          <h1 className="game-room-heading">{roomTitle}</h1>
        </div>
      </div>
      <div className="game-hud">
        <div
          aria-label={`Time remaining: ${timerDisplay}`}
          aria-live="off"
          className={`game-timer${isTimerWarning ? " is-warning" : ""}`}
          role="timer"
        >
          <span className="game-hud-label">TIME LEFT</span>
          <strong>{timerDisplay}</strong>
          <span className="game-hud-note">
            {isTimerWarning ? "LOW TIME" : "COUNTDOWN"}
          </span>
        </div>
        <button
          aria-controls="game-hint-panel"
          aria-expanded={hintPanelOpen}
          aria-label={
            hintPanelOpen
              ? "Close hint panel"
              : `Open hint panel, ${hintsRemaining} hints remaining`
          }
          className={`game-hint-button${hintPanelOpen ? " is-open" : ""}`}
          disabled={hintsDisabled}
          onClick={onToggleHintPanel}
          type="button"
        >
          <span className="game-hint-symbol">?</span>
          <span className="game-hint-copy">
            <strong>HINT</strong>
            <small>{hintsRemaining} LEFT</small>
          </span>
        </button>
        <HintPanel
          disabled={hintsDisabled}
          hintsRemaining={hintsRemaining}
          notice={hintNotice}
          objectiveTitle={objectiveTitle}
          onClose={onCloseHintPanel}
          onReveal={onRevealHint}
          open={hintPanelOpen}
          revealedHint={revealedHint}
        />
      </div>
    </header>
  );
}
