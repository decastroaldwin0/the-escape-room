"use client";

import { useCallback, useRef, useState } from "react";
import { puzzleDefinitions, type PuzzleId } from "../data/puzzles";

export function usePuzzleProgress() {
  const [solvedPuzzleIds, setSolvedPuzzleIds] = useState<PuzzleId[]>([]);
  const solvedPuzzleIdsRef = useRef(new Set<PuzzleId>());

  const isPuzzleSolved = useCallback(
    (puzzleId: PuzzleId) => solvedPuzzleIds.includes(puzzleId),
    [solvedPuzzleIds],
  );

  const solvePuzzle = useCallback((puzzleId: PuzzleId) => {
    if (solvedPuzzleIdsRef.current.has(puzzleId)) return true;

    const prerequisites = puzzleDefinitions[puzzleId].prerequisitePuzzleIds;
    if (prerequisites.some((requiredId) => !solvedPuzzleIdsRef.current.has(requiredId))) {
      return false;
    }

    solvedPuzzleIdsRef.current.add(puzzleId);
    setSolvedPuzzleIds([...solvedPuzzleIdsRef.current]);
    return true;
  }, []);

  return { isPuzzleSolved, solvePuzzle, solvedPuzzleIds };
}
