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

export function useHints() {
  const [hintsUsed, setHintsUsed] = useState(0);
  const hintsUsedRef = useRef(0);
  const objectiveHintStepsRef = useRef<Record<string, number>>({});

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
    objectiveHintStepsRef.current[objectiveId] = step + 1;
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
    revealHint,
  };
}
