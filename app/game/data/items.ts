export const inventoryItemsById = {
  "small-metal-key": {
    id: "small-metal-key",
    name: "Small Metal Key",
    description:
      "A compact, worn key. Its shape suggests a small locked container.",
    image: "/images/items/small-metal-key.png",
  },
  screwdriver: {
    id: "screwdriver",
    name: "Screwdriver",
    description:
      "A sturdy screwdriver for loosening panel screws and maintenance covers.",
    image: "/images/items/screwdriver.png",
  },
  "electrical-fuse": {
    id: "electrical-fuse",
    name: "Electrical Fuse",
    description:
      "A spare fuse that may fit an empty socket in the power distribution system.",
    image: "/images/items/electrical-fuse.png",
  },
  "security-keycard": {
    id: "security-keycard",
    name: "Security Keycard",
    description:
      "A facility access card with a faded stripe, meant for restricted readers.",
    image: "/images/items/security-keycard.png",
  },
} as const;

export type InventoryItemId = keyof typeof inventoryItemsById;
export type InventoryItem = (typeof inventoryItemsById)[InventoryItemId];

export const inventoryItems = Object.values(inventoryItemsById);

export function getInventoryItem(id: InventoryItemId): InventoryItem {
  return inventoryItemsById[id];
}

export type ItemUseRule = {
  itemId: InventoryItemId;
  successTitle: string;
  successMessage: string;
};
