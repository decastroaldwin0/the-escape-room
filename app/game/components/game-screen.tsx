"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { rooms, type RoomHotspot } from "../data/rooms";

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

function HotspotIcon({ locked }: { locked: boolean }) {
  return (
    <span className="game-hotspot-icon">
      {locked ? <LockIcon /> : <SearchIcon />}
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

  return (
    <button
      aria-label={`${isExit ? "Try locked exit" : "Inspect"}: ${hotspot.name}`}
      className={`game-hotspot${isExit ? " game-hotspot-exit" : ""}`}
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
      <HotspotIcon locked={isExit} />
      <span className="game-hotspot-label">{hotspot.name}</span>
    </button>
  );
}

export default function GameScreen() {
  const [roomIndex, setRoomIndex] = useState(0);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const room = rooms[roomIndex];

  function selectHotspot(hotspot: RoomHotspot) {
    setFeedback({
      title: hotspot.kind === "exit" ? "LOCKED EXIT" : hotspot.name,
      description: hotspot.description,
    });
  }

  function changeRoom(nextIndex: number) {
    const nextRoom = rooms[nextIndex];
    if (!nextRoom) return;

    setRoomIndex(nextIndex);
    setFeedback({
      title: nextRoom.title,
      description:
        "Temporary room navigation is active for testing. All room exits remain locked.",
    });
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
          {room.hotspots.map((hotspot) => (
            <HotspotButton
              key={hotspot.id}
              hotspot={hotspot}
              onSelect={selectHotspot}
            />
          ))}
        </section>

        <section aria-label="Game controls and status" className="game-footer">
          <div
            aria-label="Inventory placeholder with three empty slots"
            className="game-inventory"
            role="group"
          >
            <div className="game-inventory-heading">
              <span>INVENTORY</span>
              <small>PLACEHOLDER</small>
            </div>
            <div className="game-inventory-slots">
              {[1, 2, 3].map((slot) => (
                <div
                  aria-label={`Empty inventory slot ${slot}`}
                  className="game-inventory-slot"
                  key={slot}
                >
                  <span aria-hidden="true">+</span>
                </div>
              ))}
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
                  "Select a marked object to inspect it. The exit doors are locked."}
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
