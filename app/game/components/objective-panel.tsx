import type { CurrentObjective } from "../data/objectives";

export function ObjectivePanel({ objective }: { objective: CurrentObjective }) {
  return (
    <div
      aria-atomic="true"
      aria-live="polite"
      className="game-objective"
      role="status"
    >
      <div className="game-objective-copy">
        <span className="game-objective-kicker">CURRENT OBJECTIVE</span>
        <strong>{objective.title}</strong>
        <p>{objective.description}</p>
      </div>
      <span className="game-objective-step">
        STEP {objective.step} <span>/</span> {objective.total}
      </span>
    </div>
  );
}
