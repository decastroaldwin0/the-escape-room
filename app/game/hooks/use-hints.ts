"use client";

import { useRef, useState } from "react";
import { gameConfig } from "../data/game-config";
import { hintsByObjective } from "../data/hints";

export type HintResult =
  | {
      status: "revealed";
      text: string;
      step: number;
      remaining: number;
    }
  | { status: "exhausted" }
  | { status: "unavailable" };

export type HintProgress = {
  hintsUsed: number;
  objectiveHintSteps: Record<string, number>;
};

export function useHints(initialProgress?: HintProgress) {
  const [hintsUsed, setHintsUsed] = useState(initialProgress?.hintsUsed ?? 0);
  const [objectiveHintSteps, setObjectiveHintSteps] = useState(
    initialProgress?.objectiveHintSteps ?? {},
  );
  const hintsUsedRef = useRef(initialProgress?.hintsUsed ?? 0);
  const objectiveHintStepsRef = useRef(
    initialProgress?.objectiveHintSteps ?? {},
  );

  function revealHint(objectiveId: string): HintResult {
    if (hintsUsedRef.current >= gameConfig.maximumHints) {
      return { status: "exhausted" };
    }

    const objectiveHints = hintsByObjective[objectiveId];
    if (!objectiveHints) return { status: "unavailable" };

    const step = objectiveHintStepsRef.current[objectiveId] ?? 0;
    const text = objectiveHints[step];
    if (!text) return { status: "unavailable" };

    const nextUsedCount = hintsUsedRef.current + 1;
    hintsUsedRef.current = nextUsedCount;
    const nextHintSteps = {
      ...objectiveHintStepsRef.current,
      [objectiveId]: step + 1,
    };
    objectiveHintStepsRef.current = nextHintSteps;
    setObjectiveHintSteps(nextHintSteps);
    setHintsUsed(nextUsedCount);

    return {
      status: "revealed",
      text,
      step: step + 1,
      remaining: gameConfig.maximumHints - nextUsedCount,
    };
  }

  return {
    hintsUsed,
    hintsRemaining: gameConfig.maximumHints - hintsUsed,
    objectiveHintSteps,
    revealHint,
  };
}
