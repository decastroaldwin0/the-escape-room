"use client";

import { puzzleDefinitions, type PuzzleId } from "../data/puzzles";
import { PuzzleDialog } from "./puzzle-dialog";
import {
  CircuitPuzzle,
  FinalAccessPuzzle,
  SecurityTerminalPuzzle,
} from "./puzzle-panels";

export function PuzzleModal({
  puzzleId,
  onClose,
  onSolve,
}: {
  puzzleId: PuzzleId;
  onClose: () => void;
  onSolve: (puzzleId: PuzzleId) => void;
}) {
  const definition = puzzleDefinitions[puzzleId];
  const handleSolve = () => onSolve(puzzleId);

  return (
    <PuzzleDialog onClose={onClose} title={definition.title}>
      {definition.kind === "security-code" ? (
        <SecurityTerminalPuzzle definition={definition} onSolve={handleSolve} />
      ) : definition.kind === "sequence" ? (
        <CircuitPuzzle definition={definition} onSolve={handleSolve} />
      ) : definition.kind === "keypad" ? (
        <FinalAccessPuzzle definition={definition} onSolve={handleSolve} />
      ) : null}
    </PuzzleDialog>
  );
}
