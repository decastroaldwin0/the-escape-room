export type Feedback = {
  title: string;
  description: string;
};

export type GameStatus = "playing" | "victory" | "game-over";

export type RevealedHint = {
  objectiveId: string;
  text: string;
  step: number;
};

export type TransitionPhase =
  | "cleared"
  | "unlocking"
  | "opening"
  | "fade-out"
  | "arrival";

export type RoomTransition = {
  phase: TransitionPhase;
  targetRoomIndex: number | null;
};
