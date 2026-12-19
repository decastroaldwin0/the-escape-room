"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Dialog = "continue" | "instructions" | null;
type MenuIconName = "play" | "save" | "help";

function MenuIcon({ name }: { name: MenuIconName }) {
  if (name === "play") {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">
        <path d="M7.5 4.9a1.5 1.5 0 0 1 2.25-1.3l11 6.35a2.35 2.35 0 0 1 0 4.08l-11 6.35a1.5 1.5 0 0 1-2.25-1.3V4.9Z" />
      </svg>
    );
  }

  if (name === "save") {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
        <path
          d="M5 3.75h12.5L21 7.2v13.05H3V5.75A2 2 0 0 1 5 3.75Z"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <path
          d="M7.5 3.75v5.5h8v-5.5M7.5 20.25v-7h9v7M10 6h2"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
      <path
        d="M9.6 8.8a2.55 2.55 0 1 1 4.52 1.62c-1.42 1.7-2.12 2.04-2.12 4.08"
        stroke="currentColor"
        strokeWidth="2.7"
        strokeLinecap="round"
      />
      <circle cx="12" cy="18.2" r="1.25" fill="currentColor" />
    </svg>
  );
}

function ChevronIcon() {
  return (
    <svg
      aria-hidden="true"
      className="menu-button-arrow"
      viewBox="0 0 24 24"
      fill="none"
    >
      <path
        d="m9 5 7 7-7 7"
        stroke="currentColor"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function FacilityScene() {
  return (
    <div className="facility-scene" aria-hidden="true">
      <div className="facility-wall" />
      <div className="conduit">
        <span className="conduit-light" />
      </div>
      <div className="security-door">
        <div className="door-warning-stripe" />
        <div className="door-slot" />
        <div className="door-wheel" />
      </div>

      <div className="warning-light" />
      <div className="hanging-lamp" />
      <div className="crate-stack">
        <span />
        <span />
        <span />
      </div>
      <div className="facility-floor">
        <div className="floor-glow" />
      </div>
      <div className="scene-vignette" />
    </div>
  );
}

function MenuDialog({
  dialog,
  onClose,
}: {
  dialog: Exclude<Dialog, null>;
  onClose: () => void;
}) {
  const isContinue = dialog === "continue";

  return (
    <div
      className="dialog-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        aria-labelledby="menu-dialog-title"
        aria-modal="true"
        className="menu-dialog"
        role="dialog"
      >
        <button
          aria-label="Close dialog"
          className="dialog-close"
          onClick={onClose}
          type="button"
        >
          <svg aria-hidden="true" viewBox="0 0 20 20" fill="none">
            <path
              d="m5 5 10 10M15 5 5 15"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </svg>
        </button>
        <p className="dialog-eyebrow">
          {isContinue ? "MISSION STATUS" : "FIELD GUIDE"}
        </p>
        <h2 id="menu-dialog-title">
          {isContinue ? "NO SAVED GAME" : "HOW TO PLAY"}
        </h2>
        {isContinue ? (
          <p className="dialog-copy">
            There is no mission progress to continue yet. Choose New Game to
            enter the facility.
          </p>
        ) : (
          <ol className="dialog-list">
            <li>
              <span className="dialog-list-number">1</span>
              <span>Search every room for clues hidden in plain sight.</span>
            </li>
            <li>
              <span className="dialog-list-number">2</span>
              <span>
                Collect useful items and use them on matching objects.
              </span>
            </li>
            <li>
              <span className="dialog-list-number">3</span>
              <span>Connect clues to unlock each new area.</span>
            </li>
            <li>
              <span className="dialog-list-number">4</span>
              <span>Watch the clock and use hints wisely.</span>
            </li>
          </ol>
        )}
        <button className="dialog-action" onClick={onClose} type="button">
          {isContinue ? "UNDERSTOOD" : "GOT IT"}
        </button>
      </section>
    </div>
  );
}

export default function MainMenu() {
  const [dialog, setDialog] = useState<Dialog>(null);

  useEffect(() => {
    if (!dialog) return;

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setDialog(null);
    }

    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [dialog]);

  return (
    <main className="menu-screen">
      <FacilityScene />
      <div className="menu-layout">
        <section aria-label="Main menu" className="menu-panel">
          <div className="title-plaque">
            <span className="title-tag">THE</span>
            <h1 className="game-title">
              <span>ESCAPE</span>
              <strong>ROOM</strong>
            </h1>
          </div>

          <nav aria-label="Main menu options" className="menu-options">
            <Link className="menu-button menu-button-primary" href="/game">
              <span className="menu-button-icon">
                <MenuIcon name="play" />
              </span>
              <span className="menu-button-label">NEW GAME</span>
              <ChevronIcon />
            </Link>
            <button
              className="menu-button"
              onClick={() => setDialog("continue")}
              type="button"
            >
              <span className="menu-button-icon">
                <MenuIcon name="save" />
              </span>
              <span className="menu-button-label">CONTINUE</span>
              <ChevronIcon />
            </button>
            <button
              className="menu-button"
              onClick={() => setDialog("instructions")}
              type="button"
            >
              <span className="menu-button-icon">
                <MenuIcon name="help" />
              </span>
              <span className="menu-button-label">HOW TO PLAY</span>
              <ChevronIcon />
            </button>
          </nav>
        </section>
      </div>
      {dialog && <MenuDialog dialog={dialog} onClose={() => setDialog(null)} />}
    </main>
  );
}
