"use client";

import Image from "next/image";
import {
  inventoryItems,
  type InventoryItem,
  type InventoryItemId,
} from "../data/items";

function InventorySlot({
  item,
  selected,
  disabled,
  onSelect,
}: {
  item: InventoryItem;
  selected: boolean;
  disabled: boolean;
  onSelect: (item: InventoryItem) => void;
}) {
  return (
    <button
      aria-label={`${selected ? "Deselect" : "Select"} ${item.name}`}
      aria-pressed={selected}
      className={`game-inventory-slot${selected ? " is-selected" : ""}`}
      disabled={disabled}
      onClick={() => onSelect(item)}
      title={item.name}
      type="button"
    >
      <Image
        alt=""
        className="game-inventory-item-image"
        height={48}
        sizes="48px"
        src={item.image}
        width={48}
      />
    </button>
  );
}

export function InventoryPanel({
  collectedItemIds,
  selectedItemId,
  disabled,
  onSelectItem,
}: {
  collectedItemIds: readonly InventoryItemId[];
  selectedItemId: InventoryItemId | null;
  disabled: boolean;
  onSelectItem: (item: InventoryItem) => void;
}) {
  return (
    <div
      aria-label={`Inventory, ${collectedItemIds.length} of ${inventoryItems.length} items collected`}
      className="game-inventory"
      role="group"
    >
      <div className="game-inventory-heading">
        <span>INVENTORY</span>
        <small>
          {collectedItemIds.length} / {inventoryItems.length} COLLECTED
        </small>
      </div>
      <div className="game-inventory-slots">
        {inventoryItems.map((item, index) =>
          collectedItemIds.includes(item.id) ? (
            <InventorySlot
              disabled={disabled}
              item={item}
              key={item.id}
              onSelect={onSelectItem}
              selected={selectedItemId === item.id}
            />
          ) : (
            <div
              aria-label={`Empty inventory slot ${index + 1}`}
              className="game-inventory-slot is-empty"
              key={item.id}
            >
              <span aria-hidden="true">+</span>
            </div>
          ),
        )}
      </div>
    </div>
  );
}
