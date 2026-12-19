import { getInventoryItem, type InventoryItemId } from "../data/items";
import { puzzleDefinitions, type PuzzleId } from "../data/puzzles";

export type ItemUseResult = {
  matched: boolean;
  title: string;
  description: string;
};

export function resolveItemUse(
  itemId: InventoryItemId,
  targetName: string,
  puzzleId?: PuzzleId,
): ItemUseResult {
  const definition = puzzleId ? puzzleDefinitions[puzzleId] : undefined;

  if (definition?.requiredItemId === itemId) {
    return {
      matched: true,
      title: definition.successTitle,
      description: definition.successMessage,
    };
  }

  return {
    matched: false,
    title: "NO EFFECT",
    description: `${getInventoryItem(itemId).name} doesn't seem useful with ${targetName}.`,
  };
}
