"use client";

import { useCallback, useRef, useState } from "react";
import { puzzleDefinitions, type PuzzleId } from "../data/puzzles";

export function usePuzzleProgress(initialSolvedPuzzleIds: PuzzleId[] = []) {
  const [solvedPuzzleIds, setSolvedPuzzleIds] = useState<PuzzleId[]>([
    ...initialSolvedPuzzleIds,
  ]);
  const solvedPuzzleIdsRef = useRef(
    new Set<PuzzleId>(initialSolvedPuzzleIds),
  );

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
