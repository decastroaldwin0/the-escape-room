import { gameConfig } from "../data/game-config";
import {
  getAllObjectiveIds,
  getCompletedObjectiveIds,
  getCurrentObjective,
  type ObjectiveProgress,
} from "../data/objectives";
import {
  inventoryItemsById,
  type InventoryItemId,
} from "../data/items";
import { hintsByObjective } from "../data/hints";
import { puzzleDefinitions, type PuzzleId } from "../data/puzzles";
import { rooms } from "../data/rooms";

const SAVE_KEY = "the-escape-room.save";
const NEW_GAME_INTENT_KEY = "the-escape-room.new-game-intent";
export const SAVE_VERSION = 1;

export type SavedGameStatus = "playing" | "victory" | "game-over";

export type SaveGame = {
  version: typeof SAVE_VERSION;
  status: SavedGameStatus;
  currentRoomId: string;
  unlockedRoomIds: string[];
  completedRoomIds: string[];
  completedObjectiveIds: string[];
  collectedItemIds: InventoryItemId[];
  solvedPuzzleIds: PuzzleId[];
  remainingSeconds: number;
  hintsRemaining: number;
  objectiveHintSteps: Record<string, number>;
  revealedHint: { objectiveId: string; step: number } | null;
  updatedAt: number;
};

export type SaveSnapshot = Omit<
  SaveGame,
  "version" | "unlockedRoomIds" | "completedObjectiveIds" | "updatedAt"
>;

export type SaveReadResult =
  | { status: "available"; save: SaveGame }
  | { status: "none" | "invalid" | "unavailable" };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isUniqueArrayOf<T extends string>(
  value: unknown,
  allowedValues: ReadonlySet<string>,
): value is T[] {
  return (
    Array.isArray(value) &&
    value.every(
      (entry) => typeof entry === "string" && allowedValues.has(entry),
    ) &&
    new Set(value).size === value.length
  );
}

function arraysMatch(left: readonly string[], right: readonly string[]) {
  return (
    left.length === right.length &&
    left.every((value, index) => value === right[index])
  );
}

function getUnlockedRoomIds(
  currentRoomId: string,
  completedRoomIds: readonly string[],
) {
  const currentRoomIndex = rooms.findIndex((room) => room.id === currentRoomId);
  if (currentRoomIndex < 0) return [];

  const unlockedCount = Math.min(
    rooms.length,
    Math.max(currentRoomIndex + 1, completedRoomIds.length + 1),
  );
  return rooms.slice(0, unlockedCount).map((room) => room.id);
}

export function createSaveGame(snapshot: SaveSnapshot): SaveGame {
  const progress: ObjectiveProgress = {
    collectedItemIds: snapshot.collectedItemIds,
    solvedPuzzleIds: snapshot.solvedPuzzleIds,
    completedRoomIds: snapshot.completedRoomIds,
  };

  return {
    ...snapshot,
    version: SAVE_VERSION,
    unlockedRoomIds: getUnlockedRoomIds(
      snapshot.currentRoomId,
      snapshot.completedRoomIds,
    ),
    completedObjectiveIds: getCompletedObjectiveIds(progress),
    updatedAt: Date.now(),
  };
}

export function isValidSaveGame(value: unknown): value is SaveGame {
  if (!isRecord(value)) return false;
  if (value.version !== SAVE_VERSION) return false;
  if (
    value.status !== "playing" &&
    value.status !== "victory" &&
    value.status !== "game-over"
  ) {
    return false;
  }

  const roomIds = new Set(rooms.map((room) => room.id));
  const itemIds = new Set(Object.keys(inventoryItemsById));
  const puzzleIds = new Set(Object.keys(puzzleDefinitions));
  if (typeof value.currentRoomId !== "string" || !roomIds.has(value.currentRoomId)) {
    return false;
  }
  if (
    !isUniqueArrayOf<string>(value.unlockedRoomIds, roomIds) ||
    !isUniqueArrayOf<string>(value.completedRoomIds, roomIds) ||
    !isUniqueArrayOf<string>(
      value.completedObjectiveIds,
      new Set(getAllObjectiveIds()),
    ) ||
    !isUniqueArrayOf<InventoryItemId>(value.collectedItemIds, itemIds) ||
    !isUniqueArrayOf<PuzzleId>(value.solvedPuzzleIds, puzzleIds)
  ) {
    return false;
  }
  if (
    !Number.isInteger(value.remainingSeconds) ||
    (value.remainingSeconds as number) < 0 ||
    (value.remainingSeconds as number) > gameConfig.startingDurationSeconds ||
    !Number.isInteger(value.hintsRemaining) ||
    (value.hintsRemaining as number) < 0 ||
    (value.hintsRemaining as number) > gameConfig.maximumHints ||
    typeof value.updatedAt !== "number" ||
    !Number.isFinite(value.updatedAt)
  ) {
    return false;
  }
  if (!isRecord(value.objectiveHintSteps)) return false;

  const hintSteps = value.objectiveHintSteps;
  let hintsUsed = 0;
  for (const [objectiveId, step] of Object.entries(hintSteps)) {
    const availableHints = hintsByObjective[objectiveId];
    if (
      !availableHints ||
      !Number.isInteger(step) ||
      (step as number) < 1 ||
      (step as number) > availableHints.length
    ) {
      return false;
    }
    hintsUsed += step as number;
  }
  if (hintsUsed !== gameConfig.maximumHints - (value.hintsRemaining as number)) {
    return false;
  }

  const currentRoomIndex = rooms.findIndex(
    (room) => room.id === value.currentRoomId,
  );
  const completedRoomIds = value.completedRoomIds;
  if (
    completedRoomIds.length < currentRoomIndex ||
    completedRoomIds.length > currentRoomIndex + 1 ||
    !arraysMatch(
      completedRoomIds,
      rooms.slice(0, completedRoomIds.length).map((room) => room.id),
    ) ||
    !arraysMatch(
      value.unlockedRoomIds,
      getUnlockedRoomIds(value.currentRoomId, completedRoomIds),
    )
  ) {
    return false;
  }

  const collectedItemIds = value.collectedItemIds;
  const solvedPuzzleIds = value.solvedPuzzleIds;
  const solved = new Set(solvedPuzzleIds);
  if (
    (collectedItemIds.includes("small-metal-key") && !solved.has("ventilation")) ||
    (collectedItemIds.includes("security-keycard") && !solved.has("cabinet")) ||
    (collectedItemIds.includes("electrical-fuse") &&
      !solved.has("security-terminal"))
  ) {
    return false;
  }
  for (const puzzleId of solvedPuzzleIds) {
    const definition = puzzleDefinitions[puzzleId];
    if (
      definition.prerequisitePuzzleIds.some(
        (prerequisiteId) => !solved.has(prerequisiteId),
      ) ||
      (definition.requiredItemId &&
        !collectedItemIds.includes(definition.requiredItemId))
    ) {
      return false;
    }
  }

  const progressionRequirements: PuzzleId[] = [
    "cabinet",
    "security-terminal",
    "power-circuit",
  ];
  if (
    progressionRequirements
      .slice(0, currentRoomIndex)
      .some((puzzleId) => !solved.has(puzzleId)) ||
    (completedRoomIds.includes("awakening") &&
      (!solved.has("cabinet") ||
        !collectedItemIds.includes("security-keycard"))) ||
    (completedRoomIds.includes("security") &&
      !solved.has("security-terminal")) ||
    (completedRoomIds.includes("power") && !solved.has("power-circuit")) ||
    (completedRoomIds.includes("final-exit") &&
      !solved.has("final-access"))
  ) {
    return false;
  }

  const expectedObjectives = getCompletedObjectiveIds({
    collectedItemIds,
    solvedPuzzleIds,
    completedRoomIds,
  });
  if (!arraysMatch(value.completedObjectiveIds, expectedObjectives)) {
    return false;
  }

  if (value.revealedHint !== null) {
    if (
      !isRecord(value.revealedHint) ||
      typeof value.revealedHint.objectiveId !== "string" ||
      !Number.isInteger(value.revealedHint.step)
    ) {
      return false;
    }

    const hintStep = value.revealedHint.step as number;
    const objectiveId = value.revealedHint.objectiveId;
    const objectiveHints = hintsByObjective[objectiveId];
    const currentObjective = getCurrentObjective(value.currentRoomId, {
      collectedItemIds,
      solvedPuzzleIds,
      completedRoomIds,
    });
    if (
      !objectiveHints ||
      hintStep < 1 ||
      hintStep > objectiveHints.length ||
      hintSteps[objectiveId] !== hintStep ||
      currentObjective.id !== objectiveId
    ) {
      return false;
    }
  }

  if (
    (value.status === "playing" && value.remainingSeconds === 0) ||
    (value.status === "game-over" && value.remainingSeconds !== 0) ||
    (value.status === "victory" &&
      (value.currentRoomId !== "final-exit" ||
        !completedRoomIds.includes("final-exit") ||
        value.remainingSeconds === 0 ||
        !solved.has("final-access")))
  ) {
    return false;
  }

  return true;
}

function removeInvalidSave() {
  try {
    window.localStorage.removeItem(SAVE_KEY);
  } catch (error) {
    console.error("Could not remove invalid escape-room save data.", error);
  }
}

export function readSaveGame(): SaveReadResult {
  if (typeof window === "undefined") return { status: "unavailable" };

  let serialized: string | null;
  try {
    serialized = window.localStorage.getItem(SAVE_KEY);
  } catch (error) {
    console.error("Could not read escape-room save data.", error);
    return { status: "unavailable" };
  }
  if (serialized === null) return { status: "none" };

  let parsed: unknown;
  try {
    parsed = JSON.parse(serialized);
  } catch (error) {
    console.warn("Discarding corrupted escape-room save data.", error);
    removeInvalidSave();
    return { status: "invalid" };
  }
  if (!isValidSaveGame(parsed)) {
    console.warn("Discarding invalid or incompatible escape-room save data.");
    removeInvalidSave();
    return { status: "invalid" };
  }

  return { status: "available", save: parsed };
}

export function writeSaveGame(save: SaveGame): boolean {
  if (typeof window === "undefined") return false;
  if (!isValidSaveGame(save)) {
    console.error("Refusing to write invalid escape-room save data.");
    return false;
  }

  try {
    window.localStorage.setItem(SAVE_KEY, JSON.stringify(save));
    return true;
  } catch (error) {
    console.error("Could not write escape-room save data.", error);
    return false;
  }
}

export function clearSaveGame(): boolean {
  if (typeof window === "undefined") return false;

  try {
    window.localStorage.removeItem(SAVE_KEY);
    return true;
  } catch (error) {
    console.error("Could not clear escape-room save data.", error);
    return false;
  }
}

export function markNewGameIntent(): boolean {
  if (typeof window === "undefined") return false;

  try {
    window.sessionStorage.setItem(NEW_GAME_INTENT_KEY, "1");
    return true;
  } catch (error) {
    console.error("Could not mark the new-game launch request.", error);
    return false;
  }
}

export function consumeNewGameIntent(): boolean {
  if (typeof window === "undefined") return false;

  try {
    const shouldStartFresh =
      window.sessionStorage.getItem(NEW_GAME_INTENT_KEY) === "1";
    if (shouldStartFresh) {
      window.sessionStorage.removeItem(NEW_GAME_INTENT_KEY);
    }
    return shouldStartFresh;
  } catch (error) {
    console.error("Could not read the new-game launch request.", error);
    return false;
  }
}
