import { getInventoryItem, type InventoryItemId } from "../data/items";
import type { RoomHotspot } from "../data/rooms";

export type ItemUseResult = {
  matched: boolean;
  title: string;
  description: string;
};

export function resolveItemUse(
  itemId: InventoryItemId,
  hotspot: RoomHotspot,
): ItemUseResult {
  const rule = hotspot.itemUses?.find((itemUse) => itemUse.itemId === itemId);

  if (rule) {
    return {
      matched: true,
      title: rule.successTitle,
      description: rule.successMessage,
    };
  }

  return {
    matched: false,
    title: "NO EFFECT",
    description: `${getInventoryItem(itemId).name} doesn't seem useful with ${hotspot.name}.`,
  };
}
