import Link from "next/link";
import { gameConfig } from "../data/game-config";
import { formatTime } from "../lib/format";
import { CompleteIcon } from "./icons";

export function VictoryScreen({
  timeRemaining,
  hintsUsed,
  onPlayAgain,
}: {
  timeRemaining: number;
  hintsUsed: number;
  onPlayAgain: () => void;
}) {
  return (
    <div
      aria-labelledby="game-victory-title"
      aria-modal="true"
      className="game-victory"
      role="dialog"
    >
      <div aria-hidden="true" className="game-victory-mark">
        <CompleteIcon />
      </div>
      <p className="game-victory-kicker">FACILITY ACCESS · COMPLETE</p>
      <h2 id="game-victory-title">YOU ESCAPED!</h2>
      <p className="game-victory-description">
        You solved every puzzle, restored the facility, and made it out. Well
        done.
      </p>
      <div className="game-victory-stats">
        <div>
          <span>TIME REMAINING</span>
          <strong>{formatTime(timeRemaining)}</strong>
        </div>
        <div>
          <span>HINTS USED</span>
          <strong>
            {hintsUsed} / {gameConfig.maximumHints}
          </strong>
        </div>
      </div>
      <div className="game-victory-actions">
        <button
          className="game-victory-button"
          onClick={onPlayAgain}
          type="button"
        >
          PLAY AGAIN
        </button>
        <Link className="game-victory-menu-link" href="/">
          RETURN TO MAIN MENU
        </Link>
      </div>
    </div>
  );
}
