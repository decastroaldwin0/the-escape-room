import Link from "next/link";

export function GameOverScreen({ onRestart }: { onRestart: () => void }) {
  return (
    <div
      aria-labelledby="game-over-title"
      aria-modal="true"
      className="game-over"
      role="dialog"
    >
      <div aria-hidden="true" className="game-over-mark">
        <span>!</span>
      </div>
      <p className="game-over-kicker">FACILITY LOCKDOWN</p>
      <h2 id="game-over-title">GAME OVER</h2>
      <p className="game-over-description">
        Time ran out before you could escape. Start again and see if you can
        find your way out.
      </p>
      <div className="game-over-actions">
        <button className="game-over-restart" onClick={onRestart} type="button">
          RESTART
        </button>
        <Link className="game-over-menu-link" href="/">
          RETURN TO MAIN MENU
        </Link>
      </div>
    </div>
  );
}
