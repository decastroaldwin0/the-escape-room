import type { InventoryItemId } from "./items";
import type { PuzzleId } from "./puzzles";

export type ObjectiveProgress = {
  collectedItemIds: readonly InventoryItemId[];
  solvedPuzzleIds: readonly PuzzleId[];
  completedRoomIds?: readonly string[];
};

export type RoomObjective = {
  id: string;
  title: string;
  description: string;
  isComplete: (progress: ObjectiveProgress) => boolean;
};

export type CurrentObjective = RoomObjective & {
  step: number;
  total: number;
};

const hasItem = (progress: ObjectiveProgress, itemId: InventoryItemId) =>
  progress.collectedItemIds.includes(itemId);

const hasPuzzle = (progress: ObjectiveProgress, puzzleId: PuzzleId) =>
  progress.solvedPuzzleIds.includes(puzzleId);

const objectivesByRoom: Record<string, RoomObjective[]> = {
  awakening: [
    {
      id: "find-screwdriver",
      title: "Find the Screwdriver",
      description: "Search beside the work desk and collect the screwdriver.",
      isComplete: (progress) => hasItem(progress, "screwdriver"),
    },
    {
      id: "open-ventilation",
      title: "Open the Ventilation Panel",
      description:
        "Select the Screwdriver, then inspect the ventilation panel to reveal a hidden compartment.",
      isComplete: (progress) => hasPuzzle(progress, "ventilation"),
    },
    {
      id: "find-key",
      title: "Search the Hidden Compartment",
      description: "Collect the Small Metal Key revealed inside the open vent.",
      isComplete: (progress) => hasItem(progress, "small-metal-key"),
    },
    {
      id: "unlock-cabinet",
      title: "Unlock the Storage Cabinet",
      description:
        "Select the Small Metal Key, then use it on the storage locker.",
      isComplete: (progress) => hasPuzzle(progress, "cabinet"),
    },
    {
      id: "find-keycard",
      title: "Collect the Security Keycard",
      description: "Take the Security Keycard from the open storage cabinet.",
      isComplete: (progress) => hasItem(progress, "security-keycard"),
    },
    {
      id: "open-awakening-exit",
      title: "Unlock the Reinforced Exit",
      description:
        "Select the Security Keycard and interact with the reinforced exit.",
      isComplete: (progress) =>
        progress.completedRoomIds?.includes("awakening") ?? false,
    },
  ],
  security: [
    {
      id: "solve-security-terminal",
      title: "Access the Security Terminal",
      description:
        "Select the Security Keycard and inspect the restricted terminal. Read the surveillance records in timestamp order to recover its code.",
      isComplete: (progress) => hasPuzzle(progress, "security-terminal"),
    },
    {
      id: "open-security-exit",
      title: "Open the Laboratory Access Door",
      description:
        "Use the access sequence recovered from the terminal to unlock the laboratory route.",
      isComplete: (progress) =>
        progress.completedRoomIds?.includes("security") ?? false,
    },
  ],
  power: [
    {
      id: "find-fuse",
      title: "Find the Electrical Fuse",
      description:
        "Search the workbench and collect the spare Electrical Fuse.",
      isComplete: (progress) => hasItem(progress, "electrical-fuse"),
    },
    {
      id: "install-fuse",
      title: "Install the Fuse",
      description:
        "Select the Electrical Fuse and use it on the switchboard's empty fuse socket.",
      isComplete: (progress) => hasPuzzle(progress, "fuse-installation"),
    },
    {
      id: "restore-power",
      title: "Restore Facility Power",
      description:
        "Activate the switches in the order recovered from the Security Office: 3, 1, 4, 2.",
      isComplete: (progress) => hasPuzzle(progress, "power-circuit"),
    },
    {
      id: "open-power-exit",
      title: "Open the Emergency Exit",
      description:
        "Power is restored. Interact with the emergency exit to continue.",
      isComplete: (progress) =>
        progress.completedRoomIds?.includes("power") ?? false,
    },
  ],
  "final-exit": [
    {
      id: "solve-final-access",
      title: "Unlock the Final Access Panel",
      description:
        "Select the Security Keycard and inspect the panel. Enter the power-reset sequence in reverse.",
      isComplete: (progress) => hasPuzzle(progress, "final-access"),
    },
    {
      id: "open-bulkhead",
      title: "Open the Emergency Bulkhead",
      description:
        "The access panel is unlocked. Interact with the bulkhead to escape.",
      isComplete: (progress) =>
        progress.completedRoomIds?.includes("final-exit") ?? false,
    },
  ],
};

export function getCompletedObjectiveIds(
  progress: ObjectiveProgress,
): string[] {
  return Object.entries(objectivesByRoom)
    .flatMap(([roomId, objectives]) =>
      objectives
        .filter((objective) => objective.isComplete(progress))
        .map((objective) => `${roomId}:${objective.id}`),
    )
    .sort();
}

export function getAllObjectiveIds(): string[] {
  return Object.entries(objectivesByRoom)
    .flatMap(([roomId, objectives]) =>
      objectives.map((objective) => `${roomId}:${objective.id}`),
    )
    .sort();
}

export function getCurrentObjective(
  roomId: string,
  progress: ObjectiveProgress,
): CurrentObjective {
  const objectives = objectivesByRoom[roomId];
  if (!objectives) {
    throw new Error(`No objectives are defined for room "${roomId}".`);
  }

  const firstIncomplete = objectives.findIndex(
    (objective) => !objective.isComplete(progress),
  );
  const index =
    firstIncomplete === -1 ? objectives.length - 1 : firstIncomplete;
  const objective = objectives[index];

  return {
    ...objective,
    step: index + 1,
    total: objectives.length,
  };
}
