"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import {
  clearSaveGame,
  markNewGameIntent,
  readSaveGame,
} from "../game/lib/save-game";

type Dialog = "new-game" | "instructions" | null;
type SaveAvailability =
  | "checking"
  | "available"
  | "none"
  | "invalid"
  | "unavailable";

const MENU_IMAGE_SRC = "/images/main menue.jpeg";
const TRANSITION_DURATION_MS = 260;

// Exact trapezoid polygons aligned to the baked-in plates in main menue.jpeg (1344x756)
const PLATE_POLYGONS = {
  newGame: "0,0 100,39.3 100,100 0,73.2",
  continue: "0,0 100,12.4 100,90.6 0,100",
  howToPlay: "0,24.4 100,0 100,61.7 0,100",
} as const;

function PlateOutline({ points }: { points: string }) {
  return (
    <svg
      aria-hidden="true"
      className="menu-hotspot-outline"
      preserveAspectRatio="none"
      viewBox="0 0 100 100"
    >
      <polygon points={points} vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

function ToggleSwitchIcon({ active }: { active?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`menu-mobile-switch${active ? " is-active" : ""}`}
    >
      <span className="menu-mobile-switch-lever" />
    </span>
  );
}

function MenuDialog({
  dialog,
  onClose,
  onConfirmNewGame,
  saveError,
}: {
  dialog: Exclude<Dialog, null>;
  onClose: () => void;
  onConfirmNewGame: () => void;
  saveError: string | null;
}) {
  const isNewGame = dialog === "new-game";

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
          {isNewGame ? "MISSION STATUS" : "FIELD GUIDE"}
        </p>
        <h2 id="menu-dialog-title">
          {isNewGame ? "START A NEW GAME?" : "HOW TO PLAY"}
        </h2>
        {isNewGame ? (
          <p className="dialog-copy">
            Starting over will replace your current saved progress. This cannot
            be undone.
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
        {isNewGame && saveError ? (
          <p className="menu-save-error" role="alert">
            {saveError}
          </p>
        ) : null}
        {isNewGame ? (
          <div className="dialog-actions">
            <button
              className="dialog-cancel"
              onClick={onClose}
              type="button"
            >
              KEEP SAVE
            </button>
            <button
              className="dialog-action"
              onClick={onConfirmNewGame}
              type="button"
            >
              START FRESH
            </button>
          </div>
        ) : (
          <button className="dialog-action" onClick={onClose} type="button">
            GOT IT
          </button>
        )}
      </section>
    </div>
  );
}

export default function MainMenu() {
  const router = useRouter();
  const transitionTimerRef = useRef<number | null>(null);
  const [dialog, setDialog] = useState<Dialog>(null);
  const [saveAvailability, setSaveAvailability] =
    useState<SaveAvailability>("checking");
  const [menuError, setMenuError] = useState<string | null>(null);
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    function refreshSaveAvailability() {
      const result = readSaveGame();
      setSaveAvailability(result.status);
    }

    refreshSaveAvailability();
    window.addEventListener("storage", refreshSaveAvailability);
    window.addEventListener("pageshow", refreshSaveAvailability);
    window.addEventListener("focus", refreshSaveAvailability);
    return () => {
      window.removeEventListener("storage", refreshSaveAvailability);
      window.removeEventListener("pageshow", refreshSaveAvailability);
      window.removeEventListener("focus", refreshSaveAvailability);
    };
  }, []);

  useEffect(() => {
    if (!dialog) return;

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setDialog(null);
    }

    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [dialog]);

  // Reset leaving state if Next.js restores this route from <Activity>
  useEffect(() => {
    return () => {
      if (transitionTimerRef.current !== null) {
        window.clearTimeout(transitionTimerRef.current);
        transitionTimerRef.current = null;
      }
      setIsExiting(false);
    };
  }, []);

  function navigateWithTransition(href: string) {
    if (isExiting) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (reducedMotion) {
      router.push(href);
      return;
    }

    setIsExiting(true);
    transitionTimerRef.current = window.setTimeout(() => {
      router.push(href);
    }, TRANSITION_DURATION_MS);
  }

  function startFreshGame() {
    if (!clearSaveGame()) {
      setMenuError(
        "Saved progress could not be cleared. Check browser storage permissions and try again.",
      );
      return;
    }

    markNewGameIntent();
    setMenuError(null);
    setDialog(null);
    setSaveAvailability("none");
    navigateWithTransition("/game");
  }

  function chooseNewGame() {
    setMenuError(null);
    if (saveAvailability === "available") {
      setDialog("new-game");
      return;
    }
    startFreshGame();
  }

  function handleContinueClick(event: MouseEvent<HTMLAnchorElement>) {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }

    event.preventDefault();
    setMenuError(null);
    navigateWithTransition("/game/continue");
  }

  const continueUnavailable = saveAvailability !== "available";
  const continueStatus =
    saveAvailability === "available"
      ? "SAVE READY"
      : saveAvailability === "checking"
        ? "CHECKING"
        : saveAvailability === "unavailable"
          ? "UNAVAILABLE"
          : "NO SAVE";

  return (
    <main className={`menu-screen${isExiting ? " is-exiting" : ""}`}>
      <h1 className="sr-only">THE ESCAPE ROOM</h1>

      <div className="menu-stage">
        <div className="menu-world">
          <Image
            alt="Dark industrial escape room with central steel double door, exposed pipes, keypad door on the right, and wall-mounted control panel on the left"
            className="menu-artwork"
            draggable={false}
            fill
            preload
            sizes="(max-width: 820px) and (orientation: portrait) 209vw, 100vw"
            src={MENU_IMAGE_SRC}
          />

          <span aria-hidden="true" className="menu-indicator-bulb" />

          {/* Desktop / landscape: invisible hotspots aligned to baked-in wall plates */}
          <nav aria-label="Main menu options" className="menu-hotspots">
            <button
              aria-label="New Game"
              className="menu-hotspot menu-hotspot-new-game"
              disabled={saveAvailability === "checking" || isExiting}
              onClick={chooseNewGame}
              type="button"
            >
              <PlateOutline points={PLATE_POLYGONS.newGame} />
            </button>

            {continueUnavailable ? (
              <button
                aria-label={`Continue unavailable: ${continueStatus.toLowerCase()}`}
                className="menu-hotspot menu-hotspot-continue is-disabled"
                disabled
                type="button"
              >
                <PlateOutline points={PLATE_POLYGONS.continue} />
              </button>
            ) : (
              <Link
                aria-label="Continue saved game"
                className="menu-hotspot menu-hotspot-continue"
                href="/game/continue"
                onClick={handleContinueClick}
              >
                <PlateOutline points={PLATE_POLYGONS.continue} />
              </Link>
            )}

            <span
              aria-hidden="true"
              className={`menu-continue-status${
                continueUnavailable ? " is-muted" : " is-ready"
              }`}
            >
              <span className="menu-status-led" />
              {continueStatus}
            </span>

            <button
              aria-label="How to Play"
              className="menu-hotspot menu-hotspot-help"
              disabled={isExiting}
              onClick={() => setDialog("instructions")}
              type="button"
            >
              <PlateOutline points={PLATE_POLYGONS.howToPlay} />
            </button>
          </nav>
        </div>

        <div aria-hidden="true" className="menu-vignette" />
      </div>

      {/* Portrait mobile / tablet: riveted control panel positioned beneath the
          centered "THE ESCAPE ROOM" title crop (left painted plates are off-screen) */}
      <section aria-label="Main menu" className="menu-mobile-panel">
        <div className="menu-mobile-frame">
          <nav aria-label="Main menu options" className="menu-mobile-options">
            <div className="menu-mobile-row">
              <button
                className="menu-mobile-plate is-light"
                disabled={saveAvailability === "checking" || isExiting}
                onClick={chooseNewGame}
                type="button"
              >
                <span className="menu-mobile-plate-label">NEW GAME</span>
              </button>
              <span aria-hidden="true" className="menu-mobile-bulb" />
            </div>

            <div className="menu-mobile-row">
              {continueUnavailable ? (
                <button
                  aria-label={`Continue unavailable: ${continueStatus.toLowerCase()}`}
                  className="menu-mobile-plate is-rust"
                  disabled
                  type="button"
                >
                  <span className="menu-mobile-plate-copy">
                    <span className="menu-mobile-plate-label">CONTINUE</span>
                    <small className="menu-mobile-plate-status">
                      {continueStatus}
                    </small>
                  </span>
                </button>
              ) : (
                <Link
                  aria-label="Continue saved game"
                  className="menu-mobile-plate is-rust"
                  href="/game/continue"
                  onClick={handleContinueClick}
                >
                  <span className="menu-mobile-plate-copy">
                    <span className="menu-mobile-plate-label">CONTINUE</span>
                    <small className="menu-mobile-plate-status is-ready">
                      {continueStatus}
                    </small>
                  </span>
                </Link>
              )}
              <ToggleSwitchIcon active={!continueUnavailable} />
            </div>

            <div className="menu-mobile-row">
              <button
                className="menu-mobile-plate is-light"
                disabled={isExiting}
                onClick={() => setDialog("instructions")}
                type="button"
              >
                <span className="menu-mobile-plate-label">HOW TO PLAY</span>
              </button>
              <ToggleSwitchIcon />
            </div>
          </nav>
        </div>
      </section>

      {menuError ? (
        <p className="menu-toast-error" role="alert">
          {menuError}
        </p>
      ) : null}

      <div aria-hidden="true" className="menu-transition-veil" />

      {dialog ? (
        <MenuDialog
          dialog={dialog}
          onClose={() => setDialog(null)}
          onConfirmNewGame={startFreshGame}
          saveError={menuError}
        />
      ) : null}
    </main>
  );
}
