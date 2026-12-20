"use client";

import { useCallback, useRef, useState } from "react";
import {
  getInventoryItem,
  type InventoryItemId,
} from "../data/items";

export function useInventory(initialCollectedItemIds: InventoryItemId[] = []) {
  const [collectedItemIds, setCollectedItemIds] = useState<
    InventoryItemId[]
  >([...initialCollectedItemIds]);
  const [selectedItemId, setSelectedItemId] =
    useState<InventoryItemId | null>(null);
  const collectedItemIdsRef = useRef(
    new Set<InventoryItemId>(initialCollectedItemIds),
  );

  const collectItem = useCallback((itemId: InventoryItemId) => {
    if (collectedItemIdsRef.current.has(itemId)) return false;

    collectedItemIdsRef.current.add(itemId);
    setCollectedItemIds([...collectedItemIdsRef.current]);
    setSelectedItemId(itemId);
    return true;
  }, []);

  const toggleSelectedItem = useCallback((itemId: InventoryItemId) => {
    setSelectedItemId((currentItemId) =>
      currentItemId === itemId ? null : itemId,
    );
  }, []);

  return {
    collectedItemIds,
    collectItem,
    selectedItem:
      selectedItemId === null ? null : getInventoryItem(selectedItemId),
    selectedItemId,
    toggleSelectedItem,
  };
}
