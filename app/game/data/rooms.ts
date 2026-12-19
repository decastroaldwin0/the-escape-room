import type { InventoryItemId, ItemUseRule } from "./items";

export type RoomHotspot = {
  id: string;
  name: string;
  description: string;
  x: number;
  y: number;
  approach: RoomPosition;
  kind: "object" | "exit";
  collectsItemId?: InventoryItemId;
  itemUses?: ItemUseRule[];
};

export type RoomPosition = {
  x: number;
  y: number;
};

export type Room = {
  id: string;
  title: string;
  background: string;
  sceneDescription: string;
  characterStart: RoomPosition;
  hotspots: RoomHotspot[];
};

export const rooms: Room[] = [
  {
    id: "awakening",
    title: "Awakening Room",
    background: "/images/rooms/awakening-room.jpeg",
    sceneDescription:
      "A dim dormitory with a bunk bed, scattered papers, a locked locker, and a reinforced exit.",
    characterStart: { x: 81, y: 96 },
    hotspots: [
      {
        id: "bunk",
        name: "Bunk Bed",
        description:
          "A narrow metal bunk with a rumpled blanket. It looks like someone left in a hurry.",
        x: 16,
        y: 51,
        approach: { x: 28, y: 82 },
        kind: "object",
      },
      {
        id: "desk",
        name: "Work Desk",
        description:
          "Loose papers and an old desk lamp are scattered across the surface.",
        x: 42,
        y: 62,
        approach: { x: 30, y: 85 },
        kind: "object",
      },
      {
        id: "small-metal-key",
        name: "Small Metal Key",
        description: "A small key lies beside the lower bunk.",
        x: 15,
        y: 72,
        approach: { x: 25, y: 84 },
        kind: "object",
        collectsItemId: "small-metal-key",
      },
      {
        id: "ventilation-panel",
        name: "Ventilation Panel",
        description:
          "A metal cover blocks the ventilation shaft. Its screws are still in place.",
        x: 50,
        y: 30,
        approach: { x: 50, y: 77 },
        kind: "object",
        itemUses: [
          {
            itemId: "screwdriver",
            successTitle: "SCREWDRIVER FITS",
            successMessage:
              "The screwdriver fits the panel screws. The cover stays in place for now; puzzle actions are not active yet.",
          },
        ],
      },
      {
        id: "locker",
        name: "Storage Locker",
        description:
          "A heavy locker stands against the wall. Its door is shut tight.",
        x: 68,
        y: 58,
        approach: { x: 56, y: 85 },
        kind: "object",
        itemUses: [
          {
            itemId: "small-metal-key",
            successTitle: "KEY FITS",
            successMessage:
              "The key fits the locker, but its container mechanism is not active yet.",
          },
        ],
      },
      {
        id: "exit",
        name: "Reinforced Exit",
        description:
          "This door is locked and cannot be opened yet. Find a way forward first.",
        x: 94,
        y: 51,
        approach: { x: 82, y: 84 },
        kind: "exit",
      },
    ],
  },
  {
    id: "security",
    title: "Security Office",
    background: "/images/rooms/security-office.jpeg",
    sceneDescription:
      "A cluttered security office with surveillance monitors, control consoles, and a sealed doorway.",
    characterStart: { x: 78, y: 96 },
    hotspots: [
      {
        id: "monitors",
        name: "Monitor Wall",
        description:
          "A wall of surveillance screens watches over the facility. Several displays are dark.",
        x: 38,
        y: 40,
        approach: { x: 25, y: 82 },
        kind: "object",
      },
      {
        id: "console",
        name: "Security Console",
        description:
          "The console is covered in switches and indicator lights. Its systems are idle.",
        x: 56,
        y: 63,
        approach: { x: 68, y: 86 },
        kind: "object",
      },
      {
        id: "cabinet",
        name: "Filing Cabinets",
        description:
          "A stack of battered cabinets holds old facility records.",
        x: 12,
        y: 52,
        approach: { x: 24, y: 83 },
        kind: "object",
      },
      {
        id: "security-keycard",
        name: "Security Keycard",
        description: "A security keycard rests on the control desk.",
        x: 75,
        y: 70,
        approach: { x: 70, y: 87 },
        kind: "object",
        collectsItemId: "security-keycard",
      },
      {
        id: "exit",
        name: "Laboratory Access Door",
        description:
          "This door is locked and cannot be opened yet. The access system is still offline.",
        x: 92,
        y: 50,
        approach: { x: 80, y: 84 },
        kind: "exit",
        itemUses: [
          {
            itemId: "security-keycard",
            successTitle: "CARD RECOGNIZED",
            successMessage:
              "The reader recognizes the keycard, but the access system is still offline and the door remains locked.",
          },
        ],
      },
    ],
  },
  {
    id: "power",
    title: "Power Laboratory",
    background: "/images/rooms/power-laboratory.jpeg",
    sceneDescription:
      "A damaged power laboratory dominated by a large generator, workbench, and electrical panels.",
    characterStart: { x: 11, y: 96 },
    hotspots: [
      {
        id: "workbench",
        name: "Workbench",
        description:
          "Tools, notes, and loose parts have been left across the workbench.",
        x: 20,
        y: 66,
        approach: { x: 33, y: 84 },
        kind: "object",
      },
      {
        id: "electrical-fuse",
        name: "Electrical Fuse",
        description: "A spare fuse is tucked among the tools on the workbench.",
        x: 33,
        y: 68,
        approach: { x: 34, y: 85 },
        kind: "object",
        collectsItemId: "electrical-fuse",
      },
      {
        id: "generator",
        name: "Main Generator",
        description:
          "The generator is silent. Its casing is covered in warning labels and old repairs.",
        x: 55,
        y: 61,
        approach: { x: 67, y: 88 },
        kind: "object",
      },
      {
        id: "switchboard",
        name: "Electrical Switchboard",
        description:
          "A bank of switches and gauges monitors the lab's power system.",
        x: 78,
        y: 48,
        approach: { x: 66, y: 80 },
        kind: "object",
        itemUses: [
          {
            itemId: "electrical-fuse",
            successTitle: "FUSE FITS",
            successMessage:
              "The fuse fits the empty holder. The power circuit cannot be restored until its puzzle is implemented.",
          },
        ],
      },
      {
        id: "exit",
        name: "Emergency Exit",
        description:
          "This door is locked and cannot be opened yet. The emergency system is inactive.",
        x: 94,
        y: 50,
        approach: { x: 65, y: 85 },
        kind: "exit",
      },
    ],
  },
  {
    id: "final-exit",
    title: "Final Exit Chamber",
    background: "/images/rooms/final-exit-chamber.jpeg",
    sceneDescription:
      "A reinforced final-exit chamber with a massive mechanical bulkhead and its control panel.",
    characterStart: { x: 11, y: 96 },
    hotspots: [
      {
        id: "bulkhead",
        name: "Emergency Bulkhead",
        description:
          "The massive bulkhead is sealed shut. It cannot be opened yet.",
        x: 59,
        y: 47,
        approach: { x: 42, y: 84 },
        kind: "exit",
      },
      {
        id: "controls",
        name: "Bulkhead Controls",
        description:
          "The control panel is mounted beside the sealed emergency door.",
        x: 77,
        y: 49,
        approach: { x: 88, y: 83 },
        kind: "object",
      },
      {
        id: "floor-track",
        name: "Door Floor Track",
        description:
          "Heavy floor tracks guide the bulkhead when it moves. The mechanism is still.",
        x: 55,
        y: 78,
        approach: { x: 67, y: 90 },
        kind: "object",
      },
      {
        id: "screwdriver",
        name: "Screwdriver",
        description: "A screwdriver has been left beside the door mechanism.",
        x: 79,
        y: 83,
        approach: { x: 72, y: 91 },
        kind: "object",
        collectsItemId: "screwdriver",
      },
    ],
  },
];
