import { rooms } from "../data/rooms";
import type { RoomTransition } from "./types";

export function TransitionOverlay({
  transition,
  objectiveDescription,
}: {
  transition: RoomTransition;
  objectiveDescription: string | null;
}) {
  const isArrival = transition.phase === "arrival";
  const isFinal = transition.targetRoomIndex === null;
  const targetRoom =
    transition.targetRoomIndex === null
      ? null
      : rooms[transition.targetRoomIndex];
  const title = isArrival
    ? (targetRoom?.title ?? "New Room")
    : isFinal
      ? "MISSION COMPLETE"
      : "ROOM CLEARED!";
  const description = isArrival
    ? objectiveDescription
    : transition.phase === "cleared"
      ? "Objective completed. Access granted."
      : transition.phase === "unlocking"
        ? "The security access panel activates. Door lock disengaging."
        : transition.phase === "opening"
          ? "The heavy exit door is opening."
          : isFinal
            ? "The final access sequence is complete."
            : "Moving to the next room.";

  return (
    <div
      aria-live="assertive"
      className={`game-transition is-${transition.phase}${
        isFinal ? " is-final" : ""
      }`}
      role="status"
    >
      {!isArrival ? (
        <div
          aria-hidden="true"
          className={`game-transition-door is-${transition.phase}`}
        >
          <div className="game-transition-door-frame">
            <div className="game-transition-door-leaf">
              <span className="game-transition-door-panel" />
              <span className="game-transition-door-handle" />
              <span className="game-transition-door-lock" />
            </div>
          </div>
          <span className="game-transition-door-status">
            {transition.phase === "cleared"
              ? "ACCESS LOCKED"
              : "ACCESS GRANTED"}
          </span>
        </div>
      ) : null}
      <div className="game-transition-copy">
        <p>{isArrival ? "FACILITY ACCESS · NEW ROOM" : "MISSION PROGRESS"}</p>
        <h2>{title}</h2>
        <span>{description}</span>
      </div>
    </div>
  );
}
