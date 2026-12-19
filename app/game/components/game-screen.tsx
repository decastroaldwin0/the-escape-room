"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  getInventoryItem,
  inventoryItems,
  type InventoryItem,
} from "../data/items";
import { rooms, type RoomHotspot } from "../data/rooms";
import { useInventory } from "../hooks/use-inventory";
import { resolveItemUse } from "../lib/item-usage";

type Feedback = {
  title: string;
  description: string;
};

function BackIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
      <path
        d="m14.5 5-7 7 7 7M8 12h12"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
      <circle
        cx="10.8"
        cy="10.8"
        r="6.8"
        stroke="currentColor"
        strokeWidth="2.2"
      />
      <path
        d="m16 16 4.1 4.1"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
      <rect
        x="5"
        y="10"
        width="14"
        height="11"
        rx="2"
        stroke="currentColor"
        strokeWidth="2.2"
      />
      <path
        d="M8 10V7a4 4 0 0 1 8 0v3"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M12 14v3"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function CollectIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
      <path
        d="M12 5v14M5 12h14"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

function Chevron({ direction }: { direction: "previous" | "next" }) {
  return (
    <svg
      aria-hidden="true"
      className={`game-chevron game-chevron-${direction}`}
      viewBox="0 0 24 24"
      fill="none"
    >
      <path
        d="m9 5 7 7-7 7"
        stroke="currentColor"
        strokeWidth="2.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function HotspotIcon({
  locked,
  collectible,
}: {
  locked: boolean;
  collectible: boolean;
}) {
  return (
    <span className="game-hotspot-icon">
      {locked ? (
        <LockIcon />
      ) : collectible ? (
        <CollectIcon />
      ) : (
        <SearchIcon />
      )}
    </span>
  );
}

function HotspotButton({
  hotspot,
  onSelect,
}: {
  hotspot: RoomHotspot;
  onSelect: (hotspot: RoomHotspot) => void;
}) {
  const isExit = hotspot.kind === "exit";
  const isCollectible = hotspot.collectsItemId !== undefined;
  const action = isCollectible
    ? "Collect"
    : isExit
      ? "Try locked exit"
      : "Inspect";

  return (
    <button
      aria-label={`${action}: ${hotspot.name}`}
      className={`game-hotspot${isExit ? " game-hotspot-exit" : ""}${
        isCollectible ? " game-hotspot-collectible" : ""
      }`}
      data-align={
        hotspot.x >= 86 ? "right" : hotspot.x <= 14 ? "left" : "center"
      }
      onClick={(event) => {
        event.stopPropagation();
        onSelect(hotspot);
      }}
      style={{ left: `${hotspot.x}%`, top: `${hotspot.y}%` }}
      type="button"
    >
      <HotspotIcon collectible={isCollectible} locked={isExit} />
      <span className="game-hotspot-label">{hotspot.name}</span>
    </button>
  );
}

function InventorySlot({
  item,
  selected,
  onSelect,
}: {
  item: InventoryItem;
  selected: boolean;
  onSelect: (item: InventoryItem) => void;
}) {
  return (
    <button
      aria-label={`${selected ? "Deselect" : "Select"} ${item.name}`}
      aria-pressed={selected}
      className={`game-inventory-slot${selected ? " is-selected" : ""}`}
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

export default function GameScreen() {
  const [roomIndex, setRoomIndex] = useState(0);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const room = rooms[roomIndex];
  const {
    collectedItemIds,
    collectItem,
    selectedItem,
    selectedItemId,
    toggleSelectedItem,
  } = useInventory();

  function selectHotspot(hotspot: RoomHotspot) {
    if (hotspot.collectsItemId) {
      const item = getInventoryItem(hotspot.collectsItemId);
      if (!collectItem(item.id)) {
        setFeedback({
          title: "ALREADY COLLECTED",
          description: `You already have the ${item.name} in your inventory.`,
        });
        return;
      }

      setFeedback({
        title: "ITEM COLLECTED",
        description: `${item.name} added to inventory. ${item.description}`,
      });
      return;
    }

    if (selectedItem) {
      const result = resolveItemUse(selectedItem.id, hotspot);
      setFeedback({
        title: result.title,
        description: result.description,
      });
      return;
    }

    setFeedback({
      title: hotspot.kind === "exit" ? "LOCKED EXIT" : hotspot.name,
      description: hotspot.description,
    });
  }

  function selectInventoryItem(item: InventoryItem) {
    const isDeselecting = selectedItemId === item.id;
    toggleSelectedItem(item.id);

    setFeedback(
      isDeselecting
        ? {
            title: "ITEM DESELECTED",
            description: `${item.name} is no longer selected.`,
          }
        : {
            title: item.name,
            description: `Selected. ${item.description}`,
          },
    );
  }

  function changeRoom(nextIndex: number) {
    const nextRoom = rooms[nextIndex];
    if (!nextRoom) return;

    setRoomIndex(nextIndex);
    setFeedback(
      selectedItem
        ? {
            title: selectedItem.name,
            description: `Selected. ${selectedItem.description}`,
          }
        : {
            title: nextRoom.title,
            description:
              "Temporary room navigation is active for testing. All room exits remain locked.",
          },
    );
  }

  return (
    <main className="game-screen">
      <div className="game-shell">
        <header className="game-header">
          <div className="game-header-main">
            <Link
              aria-label="Return to main menu"
              className="game-back-link"
              href="/"
            >
              <BackIcon />
            </Link>
            <div className="game-room-meta">
              <p className="game-room-kicker">
                FACILITY ACCESS · ROOM {roomIndex + 1}
              </p>
              <h1 className="game-room-heading">{room.title}</h1>
            </div>
          </div>
          <div className="game-hud">
            <div
              aria-label="Timer preview only; countdown is inactive"
              className="game-timer"
            >
              <span className="game-hud-label">TIME LEFT</span>
              <strong>20:00</strong>
              <span className="game-hud-note">PREVIEW</span>
            </div>
            <button
              aria-label="Hints are a visual placeholder and are not active"
              className="game-hint-button"
              disabled
              type="button"
            >
              <span className="game-hint-symbol">?</span>
              <span className="game-hint-copy">
                <strong>HINT</strong>
                <small>COMING SOON</small>
              </span>
            </button>
          </div>
        </header>

        <section
          aria-label={`${room.title} environment`}
          className="game-stage"
        >
          <Image
            alt={room.sceneDescription}
            className="game-stage-image"
            fill
            preload
            sizes="(max-width: 760px) 100vw, min(100vw, 128svh)"
            src={room.background}
          />
          <div aria-hidden="true" className="game-stage-vignette" />
          <div aria-hidden="true" className="game-stage-room-mark">
            {String(roomIndex + 1).padStart(2, "0")} / 04
          </div>
          {room.hotspots
            .filter(
              (hotspot) =>
                !hotspot.collectsItemId ||
                !collectedItemIds.includes(hotspot.collectsItemId),
            )
            .map((hotspot) => (
            <HotspotButton
              key={hotspot.id}
              hotspot={hotspot}
              onSelect={selectHotspot}
            />
            ))}
        </section>

        <section aria-label="Game controls and status" className="game-footer">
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
                    item={item}
                    key={item.id}
                    onSelect={selectInventoryItem}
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

          <div
            aria-atomic="true"
            aria-live="polite"
            className="game-feedback"
            role="status"
          >
            <span className="game-feedback-mark" />
            <div>
              <strong>{feedback?.title ?? "ROOM INTERACTION"}</strong>
              <p>
                {feedback?.description ??
                  "Collect items, select one in your inventory, then choose a room object to try it."}
              </p>
            </div>
          </div>

          <nav
            aria-label="Temporary room test navigation"
            className="game-room-navigation"
          >
            <button
              aria-label="Previous room"
              className="game-room-nav-button"
              disabled={roomIndex === 0}
              onClick={() => changeRoom(roomIndex - 1)}
              type="button"
            >
              <Chevron direction="previous" />
              <span>PREVIOUS</span>
            </button>
            <span className="game-room-count">
              {roomIndex + 1} <span>/</span> {rooms.length}
            </span>
            <button
              aria-label="Next room"
              className="game-room-nav-button"
              disabled={roomIndex === rooms.length - 1}
              onClick={() => changeRoom(roomIndex + 1)}
              type="button"
            >
              <span>NEXT</span>
              <Chevron direction="next" />
            </button>
          </nav>
        </section>
        <p className="game-navigation-note">
          TEMPORARY ROOM TEST NAVIGATION <span>·</span> EXIT DOORS REMAIN LOCKED
        </p>
      </div>
    </main>
  );
}
