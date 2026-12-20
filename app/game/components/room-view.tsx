"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { getInventoryItem, type InventoryItemId } from "../data/items";
import type { PuzzleId } from "../data/puzzles";
import type { Room, RoomHotspot } from "../data/rooms";
import {
  CollectIcon,
  CompleteIcon,
  ExitArrowIcon,
  LockIcon,
  SearchIcon,
} from "./icons";

function HotspotIcon({
  locked,
  collectible,
  complete,
  exitReady,
  collectibleImage,
}: {
  locked: boolean;
  collectible: boolean;
  complete: boolean;
  exitReady: boolean;
  collectibleImage?: string;
}) {
  return (
    <span className="game-hotspot-icon">
      {complete ? (
        <CompleteIcon />
      ) : exitReady ? (
        <ExitArrowIcon />
      ) : locked ? (
        <LockIcon />
      ) : collectibleImage ? (
        <Image
          alt=""
          className="game-hotspot-item-image"
          height={28}
          sizes="28px"
          src={collectibleImage}
          width={28}
        />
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
  disabled,
  isComplete,
  isExitReady,
  isCollecting,
  onSelect,
}: {
  hotspot: RoomHotspot;
  disabled: boolean;
  isComplete: boolean;
  isExitReady: boolean;
  isCollecting: boolean;
  onSelect: (hotspot: RoomHotspot) => void;
}) {
  const isExit = hotspot.kind === "exit";
  const isCollectible = hotspot.collectsItemId !== undefined;
  const action = isCollectible
    ? isCollecting
      ? "Collecting"
      : "Collect"
    : isExit
      ? isExitReady
        ? "Open exit"
        : "Try locked exit"
      : isComplete
        ? "Inspect completed"
        : "Inspect";
  const mechanismState =
    isComplete && hotspot.id === "ventilation-panel"
      ? "VENT OPEN"
      : isComplete && hotspot.id === "locker"
        ? "CABINET OPEN"
        : null;

  return (
    <button
      aria-label={`${action}: ${hotspot.name}`}
      className={[
        "game-hotspot",
        isExit ? "game-hotspot-exit" : "",
        isCollectible ? "game-hotspot-collectible" : "",
        isComplete ? "is-completed" : "",
        isExitReady ? "is-unlocked" : "",
        isCollecting ? "is-collecting" : "",
      ]
        .filter(Boolean)
        .join(" ")}
      data-align={
        hotspot.x >= 86 ? "right" : hotspot.x <= 14 ? "left" : "center"
      }
      data-mechanism={
        hotspot.id === "ventilation-panel"
          ? "vent"
          : hotspot.id === "locker"
            ? "cabinet"
            : undefined
      }
      disabled={disabled || isCollecting}
      onClick={(event) => {
        event.stopPropagation();
        onSelect(hotspot);
      }}
      style={{ left: `${hotspot.x}%`, top: `${hotspot.y}%` }}
      type="button"
    >
      <HotspotIcon
        collectible={isCollectible}
        collectibleImage={
          hotspot.collectsItemId
            ? getInventoryItem(hotspot.collectsItemId).image
            : undefined
        }
        complete={isComplete}
        exitReady={isExit && isExitReady}
        locked={isExit && !isExitReady}
      />
      <span className="game-hotspot-label">{hotspot.name}</span>
      {mechanismState ? (
        <span className="game-hotspot-state">{mechanismState}</span>
      ) : null}
    </button>
  );
}

export function RoomView({
  room,
  roomIndex,
  visibleHotspots,
  collectingItemId,
  gameplayLocked,
  isPuzzleSolved,
  isExitAvailable,
  onSelectHotspot,
}: {
  room: Room;
  roomIndex: number;
  visibleHotspots: RoomHotspot[];
  collectingItemId: InventoryItemId | null;
  gameplayLocked: boolean;
  isPuzzleSolved: (puzzleId: PuzzleId) => boolean;
  isExitAvailable: (hotspot: RoomHotspot) => boolean;
  onSelectHotspot: (hotspot: RoomHotspot) => void;
}) {
  const stageScrollerRef = useRef<HTMLDivElement>(null);
  const [fitWholeRoom, setFitWholeRoom] = useState(false);

  // On phones the room is wider than the screen and can be dragged
  // sideways. Start each room centered. (No effect on desktop.)
  useEffect(() => {
    const scroller = stageScrollerRef.current;
    if (!scroller) return;
    scroller.scrollLeft = (scroller.scrollWidth - scroller.clientWidth) / 2;
  }, [roomIndex, fitWholeRoom]);

  return (
    <section
      aria-label={`${room.title} environment`}
      className={`game-stage${fitWholeRoom ? " is-fit" : ""}`}
    >
      {/* scroller = what you drag on phones; world = image + hotspots,
          so the hotspots always stay on their objects */}
      <div className="game-stage-scroller" ref={stageScrollerRef}>
        <div className="game-stage-world">
          <Image
            alt={room.sceneDescription}
            className="game-stage-image"
            fill
            preload
            sizes="(max-width: 760px) 170vw, 100vw"
            src={room.background}
          />
          {visibleHotspots.map((hotspot) => (
            <HotspotButton
              disabled={gameplayLocked}
              hotspot={hotspot}
              isCollecting={hotspot.collectsItemId === collectingItemId}
              isComplete={
                hotspot.puzzleIds !== undefined &&
                hotspot.puzzleIds.length > 0 &&
                hotspot.puzzleIds.every(isPuzzleSolved)
              }
              isExitReady={hotspot.kind === "exit" && isExitAvailable(hotspot)}
              key={hotspot.id}
              onSelect={onSelectHotspot}
            />
          ))}
        </div>
      </div>
      <div aria-hidden="true" className="game-stage-vignette" />
      <div aria-hidden="true" className="game-stage-room-mark">
        {String(roomIndex + 1).padStart(2, "0")} / 04
      </div>
      <div aria-hidden="true" className="game-stage-pan-hint" key={room.id}>
        ← DRAG TO LOOK AROUND →
      </div>
      <button
        aria-pressed={fitWholeRoom}
        className="game-stage-view-toggle"
        onClick={() => setFitWholeRoom((current) => !current)}
        type="button"
      >
        {fitWholeRoom ? "ZOOM IN" : "SEE WHOLE ROOM"}
      </button>
    </section>
  );
}
