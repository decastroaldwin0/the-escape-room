import type { InventoryItemId } from "./items";

export type PuzzleId =
  | "ventilation"
  | "cabinet"
  | "security-terminal"
  | "fuse-installation"
  | "power-circuit"
  | "final-access";

export type SurveillanceRecord = {
  timestamp: string;
  camera: string;
  observation: string;
};

type PuzzleBase = {
  title: string;
  roomId: string;
  prerequisitePuzzleIds: readonly PuzzleId[];
  requiredItemId?: InventoryItemId;
  successTitle: string;
  successMessage: string;
};

export type PuzzleDefinition =
  | (PuzzleBase & { kind: "item" })
  | (PuzzleBase & {
      kind: "security-code";
      code: string;
      records: readonly SurveillanceRecord[];
      revealedClue: string;
    })
  | (PuzzleBase & {
      kind: "sequence";
      sequence: readonly number[];
    })
  | (PuzzleBase & {
      kind: "keypad";
      code: string;
      instructions: string;
    });

const powerSequence = [3, 1, 4, 2] as const;

export const puzzleDefinitions: Record<PuzzleId, PuzzleDefinition> = {
  ventilation: {
    kind: "item",
    title: "Ventilation Panel",
    roomId: "awakening",
    prerequisitePuzzleIds: [],
    requiredItemId: "screwdriver",
    successTitle: "COMPARTMENT REVEALED",
    successMessage:
      "The panel screws come loose, revealing a small hidden compartment.",
  },
  cabinet: {
    kind: "item",
    title: "Storage Cabinet",
    roomId: "awakening",
    prerequisitePuzzleIds: ["ventilation"],
    requiredItemId: "small-metal-key",
    successTitle: "CABINET UNLOCKED",
    successMessage:
      "The key turns in the cabinet lock. A security keycard is inside.",
  },
  "security-terminal": {
    kind: "security-code",
    title: "Restricted Security Terminal",
    roomId: "security",
    prerequisitePuzzleIds: ["cabinet"],
    requiredItemId: "security-keycard",
    code: "4261",
    records: [
      {
        timestamp: "06:12",
        camera: "Hall Camera",
        observation: "The first keypad digit recorded was 4.",
      },
      {
        timestamp: "06:15",
        camera: "North Corridor",
        observation: "The second keypad digit recorded was 2.",
      },
      {
        timestamp: "06:21",
        camera: "Control Room",
        observation: "The third keypad digit recorded was 6.",
      },
      {
        timestamp: "06:28",
        camera: "Exit Camera",
        observation: "The final keypad digit recorded was 1.",
      },
    ],
    revealedClue:
      "Power reset sequence: 3, 1, 4, 2. The final access code uses this sequence in reverse.",
    successTitle: "SECURITY SEQUENCE RECOVERED",
    successMessage:
      "The terminal accepts the access code and decrypts a maintenance record.",
  },
  "fuse-installation": {
    kind: "item",
    title: "Switchboard Fuse Socket",
    roomId: "power",
    prerequisitePuzzleIds: ["security-terminal"],
    requiredItemId: "electrical-fuse",
    successTitle: "FUSE INSTALLED",
    successMessage:
      "The fuse is seated in the switchboard. The circuit still needs the sequence from the security terminal.",
  },
  "power-circuit": {
    kind: "sequence",
    title: "Power Circuit Reset",
    roomId: "power",
    prerequisitePuzzleIds: ["fuse-installation"],
    sequence: powerSequence,
    successTitle: "FACILITY POWER RESTORED",
    successMessage:
      "The switches activate in the correct order and the facility power comes back online.",
  },
  "final-access": {
    kind: "keypad",
    title: "Final Access Panel",
    roomId: "final-exit",
    prerequisitePuzzleIds: ["security-terminal", "power-circuit"],
    requiredItemId: "security-keycard",
    code: [...powerSequence].reverse().join(""),
    instructions:
      "Use the emergency access rule recovered from the security terminal: enter the power reset sequence in reverse.",
    successTitle: "FINAL EXIT UNLOCKED",
    successMessage:
      "The keypad accepts the reversed sequence and unlocks the final bulkhead.",
  },
};
