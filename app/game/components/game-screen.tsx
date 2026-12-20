"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  getInventoryItem,
  inventoryItems,
  type InventoryItem,
  type InventoryItemId,
} from "../data/items";
import { hintsByObjective } from "../data/hints";
import { gameConfig } from "../data/game-config";
import { useHints } from "../hooks/use-hints";
import { getCurrentObjective } from "../data/objectives";
import { puzzleDefinitions, type PuzzleId } from "../data/puzzles";
import { rooms, type RoomHotspot } from "../data/rooms";
import { useInventory } from "../hooks/use-inventory";
import { usePuzzleProgress } from "../hooks/use-puzzle-progress";
import { resolveItemUse } from "../lib/item-usage";
import {
  clearSaveGame,
  consumeNewGameIntent,
  createSaveGame,
  readSaveGame,
  writeSaveGame,
  type SaveGame,
} from "../lib/save-game";
import { PuzzleDialog } from "./puzzle-dialog";
import {
  CircuitPuzzle,
  FinalAccessPuzzle,
  SecurityTerminalPuzzle,
} from "./puzzle-panels";

type Feedback = {
  title: string;
  description: string;
};

type GameStatus = "playing" | "victory" | "game-over";

type RevealedHint = {
  objectiveId: string;
  text: string;
  step: number;
};

function formatTime(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(
    remainingSeconds,
  ).padStart(2, "0")}`;
}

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

function CompleteIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
      <path
        d="m5 12 4.5 4.5L19 7"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ExitArrowIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
      <path
        d="M13 5h5a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-5M10 16l4-4-4-4m4 4H4"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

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

type TransitionPhase =
  | "cleared"
  | "unlocking"
  | "opening"
  | "fade-out"
  | "arrival";

type RoomTransition = {
  phase: TransitionPhase;
  targetRoomIndex: number | null;
};

function TransitionOverlay({
  transition,
  objectiveDescription,
}: {
  transition: RoomTransition;
  objectiveDescription: string | null;
}) {
  const isArrival = transition.phase === "arrival";
  const isFinal = transition.targetRoomIndex === null;
  const targetRoom =
    transition.targetRoomIndex === null
      ? null
      : rooms[transition.targetRoomIndex];
  const title = isArrival
    ? (targetRoom?.title ?? "New Room")
    : isFinal
      ? "MISSION COMPLETE"
      : "ROOM CLEARED!";
  const description = isArrival
    ? objectiveDescription
    : transition.phase === "cleared"
      ? "Objective completed. Access granted."
      : transition.phase === "unlocking"
        ? "The security access panel activates. Door lock disengaging."
        : transition.phase === "opening"
          ? "The heavy exit door is opening."
          : isFinal
            ? "The final access sequence is complete."
            : "Moving to the next room.";

  return (
    <div
      aria-live="assertive"
      className={`game-transition is-${transition.phase}${
        isFinal ? " is-final" : ""
      }`}
      role="status"
    >
      {!isArrival ? (
        <div
          aria-hidden="true"
          className={`game-transition-door is-${transition.phase}`}
        >
          <div className="game-transition-door-frame">
            <div className="game-transition-door-leaf">
              <span className="game-transition-door-panel" />
              <span className="game-transition-door-handle" />
              <span className="game-transition-door-lock" />
            </div>
          </div>
          <span className="game-transition-door-status">
            {transition.phase === "cleared"
              ? "ACCESS LOCKED"
              : "ACCESS GRANTED"}
          </span>
        </div>
      ) : null}
      <div className="game-transition-copy">
        <p>{isArrival ? "FACILITY ACCESS · NEW ROOM" : "MISSION PROGRESS"}</p>
        <h2>{title}</h2>
        <span>{description}</span>
      </div>
    </div>
  );
}

function VictoryOverlay({
  timeRemaining,
  hintsUsed,
  onPlayAgain,
}: {
  timeRemaining: number;
  hintsUsed: number;
  onPlayAgain: () => void;
}) {
  return (
    <div
      aria-labelledby="game-victory-title"
      aria-modal="true"
      className="game-victory"
      role="dialog"
    >
      <div aria-hidden="true" className="game-victory-mark">
        <CompleteIcon />
      </div>
      <p className="game-victory-kicker">FACILITY ACCESS · COMPLETE</p>
      <h2 id="game-victory-title">YOU ESCAPED!</h2>
      <p className="game-victory-description">
        You solved every puzzle, restored the facility, and made it out. Well
        done.
      </p>
      <div className="game-victory-stats">
        <div>
          <span>TIME REMAINING</span>
          <strong>{formatTime(timeRemaining)}</strong>
        </div>
        <div>
          <span>HINTS USED</span>
          <strong>
            {hintsUsed} / {gameConfig.maximumHints}
          </strong>
        </div>
      </div>
      <div className="game-victory-actions">
        <button
          className="game-victory-button"
          onClick={onPlayAgain}
          type="button"
        >
          PLAY AGAIN
        </button>
        <Link className="game-victory-menu-link" href="/">
          RETURN TO MAIN MENU
        </Link>
      </div>
    </div>
  );
}

function GameOverOverlay({ onRestart }: { onRestart: () => void }) {
  return (
    <div
      aria-labelledby="game-over-title"
      aria-modal="true"
      className="game-over"
      role="dialog"
    >
      <div aria-hidden="true" className="game-over-mark">
        <span>!</span>
      </div>
      <p className="game-over-kicker">FACILITY LOCKDOWN</p>
      <h2 id="game-over-title">GAME OVER</h2>
      <p className="game-over-description">
        Time ran out before you could escape. Start again and see if you can
        find your way out.
      </p>
      <div className="game-over-actions">
        <button className="game-over-restart" onClick={onRestart} type="button">
          RESTART
        </button>
        <Link className="game-over-menu-link" href="/">
          RETURN TO MAIN MENU
        </Link>
      </div>
    </div>
  );
}

function HintPanel({
  open,
  objectiveTitle,
  hintsRemaining,
  revealedHint,
  notice,
  disabled,
  onClose,
  onReveal,
}: {
  open: boolean;
  objectiveTitle: string;
  hintsRemaining: number;
  revealedHint: RevealedHint | null;
  notice: string | null;
  disabled: boolean;
  onClose: () => void;
  onReveal: () => void;
}) {
  return (
    <section
      aria-hidden={!open}
      aria-label="Hint panel"
      className={`game-hint-panel${open ? " is-open" : ""}`}
      id="game-hint-panel"
      inert={!open}
    >
      <header className="game-hint-panel-header">
        <div>
          <span>FIELD NOTES</span>
          <strong>{hintsRemaining} HINTS LEFT</strong>
        </div>
        <button
          aria-label="Close hint panel"
          className="game-hint-panel-close"
          onClick={onClose}
          type="button"
        >
          ×
        </button>
      </header>
      <p className="game-hint-objective">{objectiveTitle}</p>
      {revealedHint ? (
        <div
          className="game-hint-clue"
          key={`${revealedHint.objectiveId}-${revealedHint.step}`}
        >
          <span>CLUE {revealedHint.step}</span>
          <p>{revealedHint.text}</p>
        </div>
      ) : (
        <p className="game-hint-placeholder">
          Reveal a clue for your current objective.
        </p>
      )}
      {notice ? (
        <p className="game-hint-notice" role="status">
          {notice}
        </p>
      ) : null}
      {hintsRemaining === 0 ? (
        <p className="game-hint-exhausted">
          You have used all three hints for this playthrough.
        </p>
      ) : null}
      <button
        className="game-hint-reveal-button"
        disabled={disabled || hintsRemaining === 0}
        onClick={onReveal}
        type="button"
      >
        {hintsRemaining === 0 ? "NO HINTS LEFT" : "REVEAL NEXT CLUE"}
      </button>
    </section>
  );
}

function GameLaunchNotice({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <main className="game-screen">
      <section
        aria-labelledby="game-launch-title"
        className="game-launch-notice"
      >
        <p>FACILITY ACCESS · SAVE STATUS</p>
        <h1 id="game-launch-title">{title}</h1>
        <span>{description}</span>
        <Link href="/">RETURN TO MAIN MENU</Link>
      </section>
    </main>
  );
}

export default function GameScreen({ mode }: { mode: "new" | "continue" }) {
  const [launchStatus, setLaunchStatus] = useState<
    "loading" | "ready" | "unavailable"
  >("loading");
  const [savedGame, setSavedGame] = useState<SaveGame | null>(null);
  const [freshSession, setFreshSession] = useState(mode === "new");
  const [sessionKey, setSessionKey] = useState(0);
  const [launchError, setLaunchError] = useState(
    "No valid saved game is available to continue.",
  );

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      if (mode === "new") {
        const shouldStartFresh = consumeNewGameIntent();
        if (shouldStartFresh && !clearSaveGame()) {
          setLaunchError(
            "Browser storage is unavailable, so a fresh game could not be started safely.",
          );
          setLaunchStatus("unavailable");
          return;
        }

        if (shouldStartFresh) {
          setSavedGame(null);
          setFreshSession(true);
          setLaunchStatus("ready");
          return;
        }

        const result = readSaveGame();
        if (result.status === "available") {
          setSavedGame(result.save);
          setFreshSession(false);
          setLaunchStatus("ready");
        } else if (result.status === "unavailable") {
          setLaunchError(
            "Browser storage is unavailable. Enable local storage and try again.",
          );
          setLaunchStatus("unavailable");
        } else {
          setSavedGame(null);
          setFreshSession(true);
          setLaunchStatus("ready");
        }
        return;
      }

      const result = readSaveGame();
      if (result.status === "available") {
        setSavedGame(result.save);
        setFreshSession(false);
        setLaunchStatus("ready");
        return;
      }

      setLaunchError(
        result.status === "unavailable"
          ? "Browser storage is unavailable. Enable local storage and try again."
          : "No valid saved game is available to continue.",
      );
      setLaunchStatus("unavailable");
    }, 0);

    return () => window.clearTimeout(timeout);
  }, [mode]);

  function restartPlaythrough() {
    clearSaveGame();
    setSavedGame(null);
    setFreshSession(true);
    setSessionKey((current) => current + 1);
  }

  if (launchStatus !== "ready") {
    return (
      <GameLaunchNotice
        description={
          launchStatus === "loading"
            ? "Checking your saved mission data."
            : launchError
        }
        title={launchStatus === "loading" ? "LOADING GAME" : "SAVE UNAVAILABLE"}
      />
    );
  }

  return (
    <GameSession
      initialSave={freshSession ? null : savedGame}
      key={sessionKey}
      onRestart={restartPlaythrough}
    />
  );
}

function GameSession({
  initialSave,
  onRestart,
}: {
  initialSave: SaveGame | null;
  onRestart: () => void;
}) {
  const initialRoomIndex = initialSave
    ? rooms.findIndex((entry) => entry.id === initialSave.currentRoomId)
    : 0;
  const [roomIndex, setRoomIndex] = useState(
    initialRoomIndex < 0 ? 0 : initialRoomIndex,
  );
  const [completedRoomIds, setCompletedRoomIds] = useState<string[]>(
    initialSave?.completedRoomIds ?? [],
  );
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [activePuzzleId, setActivePuzzleId] = useState<PuzzleId | null>(null);
  const [collectingItemId, setCollectingItemId] =
    useState<InventoryItemId | null>(null);
  const [roomTransition, setRoomTransition] = useState<RoomTransition | null>(
    null,
  );
  const [gameStatus, setGameStatus] = useState<GameStatus>(
    initialSave?.status ?? "playing",
  );
  const [remainingSeconds, setRemainingSeconds] = useState(
    initialSave?.remainingSeconds ?? gameConfig.startingDurationSeconds,
  );
  const gameStatusRef = useRef<GameStatus>(initialSave?.status ?? "playing");
  const startingRemainingSecondsRef = useRef(
    initialSave?.remainingSeconds ?? gameConfig.startingDurationSeconds,
  );
  const deadlineRef = useRef<number | null>(null);
  const stageScrollerRef = useRef<HTMLDivElement>(null);
  const [fitWholeRoom, setFitWholeRoom] = useState(false);
  const [hintPanelOpen, setHintPanelOpen] = useState(false);
  const [revealedHint, setRevealedHint] = useState<RevealedHint | null>(() => {
    const savedHint = initialSave?.revealedHint;
    if (!savedHint) return null;

    return {
      ...savedHint,
      text: hintsByObjective[savedHint.objectiveId][savedHint.step - 1],
    };
  });
  const [hintNotice, setHintNotice] = useState<string | null>(null);
  const [saveError, setSaveError] = useState(false);
  const room = rooms[roomIndex];
  const {
    collectedItemIds,
    collectItem,
    selectedItem,
    selectedItemId,
    toggleSelectedItem,
  } = useInventory(initialSave?.collectedItemIds);
  const { isPuzzleSolved, solvePuzzle, solvedPuzzleIds } = usePuzzleProgress(
    initialSave?.solvedPuzzleIds,
  );
  const { hintsRemaining, hintsUsed, objectiveHintSteps, revealHint } =
    useHints(
      initialSave
        ? {
            hintsUsed: gameConfig.maximumHints - initialSave.hintsRemaining,
            objectiveHintSteps: initialSave.objectiveHintSteps,
          }
        : undefined,
    );
  const isVictory = gameStatus === "victory";
  const isGameOver = gameStatus === "game-over";
  const gameplayLocked = roomTransition !== null || gameStatus !== "playing";
  const objective = getCurrentObjective(room.id, {
    collectedItemIds,
    solvedPuzzleIds,
    completedRoomIds,
  });

  // On phones the room is wider than the screen and can be dragged
  // sideways. Start each room centered. (No effect on desktop.)
  useEffect(() => {
    const scroller = stageScrollerRef.current;
    if (!scroller) return;
    scroller.scrollLeft = (scroller.scrollWidth - scroller.clientWidth) / 2;
  }, [roomIndex, fitWholeRoom]);

  useEffect(() => {
    if (gameStatus !== "playing") return;
    if (deadlineRef.current === null) {
      deadlineRef.current =
        Date.now() + startingRemainingSecondsRef.current * 1000;
    }

    const updateRemainingTime = () => {
      if (deadlineRef.current === null) return;
      const nextRemaining = Math.max(
        0,
        Math.ceil((deadlineRef.current - Date.now()) / 1000),
      );
      setRemainingSeconds((current) =>
        current === nextRemaining ? current : nextRemaining,
      );

      if (nextRemaining === 0 && gameStatusRef.current === "playing") {
        gameStatusRef.current = "game-over";
        setGameStatus("game-over");
      }
    };

    updateRemainingTime();
    const timerId = window.setInterval(updateRemainingTime, 250);
    return () => window.clearInterval(timerId);
  }, [gameStatus]);

  useEffect(() => {
    if (!collectingItemId) return;

    const timeout = window.setTimeout(() => setCollectingItemId(null), 420);
    return () => window.clearTimeout(timeout);
  }, [collectingItemId]);

  useEffect(() => {
    if (!roomTransition || gameStatus !== "playing") return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const durations: Record<TransitionPhase, number> = reducedMotion
      ? {
          cleared: 80,
          unlocking: 80,
          opening: 80,
          "fade-out": 80,
          arrival: 100,
        }
      : {
          cleared: 600,
          unlocking: 650,
          opening: 750,
          "fade-out": 400,
          arrival: 850,
        };

    const timeout = window.setTimeout(() => {
      if (roomTransition.phase === "cleared") {
        setRoomTransition({ ...roomTransition, phase: "unlocking" });
        return;
      }

      if (roomTransition.phase === "unlocking") {
        setRoomTransition({ ...roomTransition, phase: "opening" });
        return;
      }

      if (roomTransition.phase === "opening") {
        setRoomTransition({ ...roomTransition, phase: "fade-out" });
        return;
      }

      if (roomTransition.phase === "fade-out") {
        if (roomTransition.targetRoomIndex === null) {
          if (gameStatusRef.current !== "playing") return;

          setFeedback({
            title: "ESCAPE COMPLETE",
            description: "You made it out of the facility.",
          });
          gameStatusRef.current = "victory";
          setGameStatus("victory");
          setRoomTransition(null);
          return;
        }

        const nextRoom = rooms[roomTransition.targetRoomIndex];
        const nextObjective = getCurrentObjective(nextRoom.id, {
          collectedItemIds,
          solvedPuzzleIds,
          completedRoomIds,
        });
        setRoomIndex(roomTransition.targetRoomIndex);
        setHintPanelOpen(false);
        setRevealedHint(null);
        setHintNotice(null);
        setFeedback({
          title: nextRoom.title.toUpperCase(),
          description: nextObjective.description,
        });
        setRoomTransition({ ...roomTransition, phase: "arrival" });
        return;
      }

      setRoomTransition(null);
    }, durations[roomTransition.phase]);

    return () => window.clearTimeout(timeout);
  }, [
    roomTransition,
    collectedItemIds,
    solvedPuzzleIds,
    completedRoomIds,
    gameStatus,
  ]);

  useEffect(() => {
    const save = createSaveGame({
      status: gameStatus,
      currentRoomId: room.id,
      completedRoomIds,
      collectedItemIds,
      solvedPuzzleIds,
      remainingSeconds,
      hintsRemaining,
      objectiveHintSteps,
      revealedHint: revealedHint
        ? {
            objectiveId: revealedHint.objectiveId,
            step: revealedHint.step,
          }
        : null,
    });
    const failed = !writeSaveGame(save);
    const timeout = window.setTimeout(() => setSaveError(failed), 0);

    return () => window.clearTimeout(timeout);
  }, [
    gameStatus,
    room.id,
    completedRoomIds,
    collectedItemIds,
    solvedPuzzleIds,
    remainingSeconds,
    hintsRemaining,
    objectiveHintSteps,
    revealedHint,
  ]);

  function findMissingPuzzle(requiredPuzzleIds?: readonly PuzzleId[]) {
    return requiredPuzzleIds?.find((puzzleId) => !isPuzzleSolved(puzzleId));
  }

  function isExitAvailable(hotspot: RoomHotspot) {
    const missingItem = hotspot.requiredItemIds?.some(
      (itemId) => !collectedItemIds.includes(itemId),
    );
    return !findMissingPuzzle(hotspot.requiredPuzzleIds) && !missingItem;
  }

  function reportMissingPuzzle(puzzleId: PuzzleId) {
    setFeedback({
      title: "PREREQUISITE REQUIRED",
      description: `Complete ${puzzleDefinitions[puzzleId].title} before continuing.`,
    });
  }

  function dismissHintForProgress() {
    setHintPanelOpen(false);
    setRevealedHint(null);
    setHintNotice(null);
  }

  function completePuzzle(puzzleId: PuzzleId) {
    if (gameplayLocked) return;

    if (!solvePuzzle(puzzleId)) {
      const missingPuzzleId = findMissingPuzzle(
        puzzleDefinitions[puzzleId].prerequisitePuzzleIds,
      );
      if (missingPuzzleId) reportMissingPuzzle(missingPuzzleId);
      return;
    }

    dismissHintForProgress();
    const definition = puzzleDefinitions[puzzleId];
    setFeedback({
      title: definition.successTitle,
      description:
        definition.kind === "security-code"
          ? `${definition.successMessage} ${definition.revealedClue}`
          : definition.successMessage,
    });
  }

  function attemptPuzzle(puzzleId: PuzzleId) {
    if (gameplayLocked) return;

    const definition = puzzleDefinitions[puzzleId];
    const missingPuzzleId = findMissingPuzzle(definition.prerequisitePuzzleIds);
    if (missingPuzzleId) {
      reportMissingPuzzle(missingPuzzleId);
      return;
    }

    if (definition.requiredItemId) {
      const requiredItem = getInventoryItem(definition.requiredItemId);
      if (!collectedItemIds.includes(definition.requiredItemId)) {
        setFeedback({
          title: "ITEM REQUIRED",
          description: `Find the ${requiredItem.name} before using ${definition.title}.`,
        });
        return;
      }

      if (selectedItemId !== definition.requiredItemId) {
        if (selectedItemId) {
          const result = resolveItemUse(
            selectedItemId,
            definition.title,
            puzzleId,
          );
          setFeedback({ title: result.title, description: result.description });
        } else {
          setFeedback({
            title: "SELECT REQUIRED ITEM",
            description: `Select the ${requiredItem.name}, then interact with ${definition.title}.`,
          });
        }
        return;
      }

      const result = resolveItemUse(
        definition.requiredItemId,
        definition.title,
        puzzleId,
      );
      if (!result.matched) {
        setFeedback({ title: result.title, description: result.description });
        return;
      }
    }

    if (definition.kind === "item") {
      completePuzzle(puzzleId);
      return;
    }

    setHintPanelOpen(false);
    setActivePuzzleId(puzzleId);
  }

  function selectHotspot(hotspot: RoomHotspot) {
    if (gameplayLocked) return;

    const missingPuzzleId = findMissingPuzzle(hotspot.requiredPuzzleIds);
    if (missingPuzzleId) {
      reportMissingPuzzle(missingPuzzleId);
      return;
    }

    const missingItemId = hotspot.requiredItemIds?.find(
      (itemId) => !collectedItemIds.includes(itemId),
    );
    if (missingItemId) {
      const requiredItem = getInventoryItem(missingItemId);
      setFeedback({
        title: "ITEM REQUIRED",
        description: `Collect the ${requiredItem.name} before using ${hotspot.name}.`,
      });
      return;
    }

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
      dismissHintForProgress();
      setCollectingItemId(item.id);
      return;
    }

    if (hotspot.kind === "exit") {
      dismissHintForProgress();
      setActivePuzzleId(null);
      setCompletedRoomIds((current) =>
        current.includes(room.id) ? current : [...current, room.id],
      );
      setRoomTransition({
        phase: "cleared",
        targetRoomIndex: roomIndex + 1 < rooms.length ? roomIndex + 1 : null,
      });
      return;
    }

    if (hotspot.puzzleIds?.length) {
      const nextPuzzleId = hotspot.puzzleIds.find(
        (puzzleId) => !isPuzzleSolved(puzzleId),
      );
      if (nextPuzzleId) {
        attemptPuzzle(nextPuzzleId);
        return;
      }

      const lastPuzzleId = hotspot.puzzleIds[hotspot.puzzleIds.length - 1];
      const definition = puzzleDefinitions[lastPuzzleId];
      setFeedback({
        title: definition.successTitle,
        description:
          definition.kind === "security-code"
            ? `${definition.successMessage} ${definition.revealedClue}`
            : definition.successMessage,
      });
      return;
    }

    if (selectedItem) {
      const result = resolveItemUse(selectedItem.id, hotspot.name);
      setFeedback({
        title: result.title,
        description: result.description,
      });
      return;
    }

    setFeedback({
      title: hotspot.name,
      description: hotspot.description,
    });
  }

  function selectInventoryItem(item: InventoryItem) {
    if (gameplayLocked) return;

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

  function toggleHintPanel() {
    if (gameplayLocked || activePuzzleId !== null) return;
    setHintNotice(null);
    setHintPanelOpen((open) => !open);
  }

  function revealCurrentHint() {
    if (gameplayLocked || activePuzzleId !== null) return;

    const result = revealHint(objective.id);
    if (result.status === "revealed") {
      setRevealedHint({
        objectiveId: objective.id,
        text: result.text,
        step: result.step,
      });
      setHintNotice(null);
    } else if (result.status === "exhausted") {
      setHintNotice("All three hints have been used for this playthrough.");
    } else {
      setHintNotice("No hint is available for this objective.");
    }
  }

  function renderActivePuzzle() {
    if (!activePuzzleId || gameplayLocked) return null;

    const puzzleId = activePuzzleId;
    const definition = puzzleDefinitions[puzzleId];
    const onSolve = () => completePuzzle(puzzleId);

    return (
      <PuzzleDialog
        onClose={() => setActivePuzzleId(null)}
        title={definition.title}
      >
        {definition.kind === "security-code" ? (
          <SecurityTerminalPuzzle definition={definition} onSolve={onSolve} />
        ) : definition.kind === "sequence" ? (
          <CircuitPuzzle definition={definition} onSolve={onSolve} />
        ) : definition.kind === "keypad" ? (
          <FinalAccessPuzzle definition={definition} onSolve={onSolve} />
        ) : null}
      </PuzzleDialog>
    );
  }

  const transitionObjective =
    roomTransition?.phase === "arrival" &&
    roomTransition.targetRoomIndex !== null
      ? getCurrentObjective(rooms[roomTransition.targetRoomIndex].id, {
          collectedItemIds,
          solvedPuzzleIds,
          completedRoomIds,
        })
      : null;
  const visibleHotspots = room.hotspots.filter((hotspot) => {
    if (
      hotspot.collectsItemId &&
      collectedItemIds.includes(hotspot.collectsItemId) &&
      collectingItemId !== hotspot.collectsItemId
    ) {
      return false;
    }

    return !(
      hotspot.collectsItemId && findMissingPuzzle(hotspot.requiredPuzzleIds)
    );
  });
  const feedbackTone =
    feedback?.title &&
    /NO EFFECT|REQUIRED|LOCKED|DENIED|ALREADY/.test(feedback.title)
      ? "warning"
      : feedback?.title &&
          /UNLOCKED|REVEALED|INSTALLED|RESTORED|RECOVERED|COLLECTED|COMPLETE/.test(
            feedback.title,
          )
        ? "success"
        : "neutral";
  const timerDisplay = formatTime(remainingSeconds);
  const isTimerWarning = remainingSeconds <= gameConfig.lowTimeWarningSeconds;
  const hintForObjective =
    revealedHint?.objectiveId === objective.id ? revealedHint : null;

  return (
    <main aria-busy={gameplayLocked} className="game-screen">
      {saveError ? (
        <p className="game-save-warning" role="alert">
          Progress could not be saved in this browser.
        </p>
      ) : null}
      <div className="game-shell" inert={gameplayLocked}>
        <header className="game-header">
          <div className="game-header-main">
            <Link
              aria-disabled={gameplayLocked}
              aria-label="Return to main menu"
              className="game-back-link"
              href="/"
              onClick={(event) => {
                if (gameplayLocked) event.preventDefault();
              }}
              tabIndex={gameplayLocked ? -1 : undefined}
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
              aria-label={`Time remaining: ${timerDisplay}`}
              aria-live="off"
              className={`game-timer${isTimerWarning ? " is-warning" : ""}`}
              role="timer"
            >
              <span className="game-hud-label">TIME LEFT</span>
              <strong>{timerDisplay}</strong>
              <span className="game-hud-note">
                {isTimerWarning ? "LOW TIME" : "COUNTDOWN"}
              </span>
            </div>
            <button
              aria-controls="game-hint-panel"
              aria-expanded={hintPanelOpen}
              aria-label={
                hintPanelOpen
                  ? "Close hint panel"
                  : `Open hint panel, ${hintsRemaining} hints remaining`
              }
              className={`game-hint-button${hintPanelOpen ? " is-open" : ""}`}
              disabled={gameplayLocked || activePuzzleId !== null}
              onClick={toggleHintPanel}
              type="button"
            >
              <span className="game-hint-symbol">?</span>
              <span className="game-hint-copy">
                <strong>HINT</strong>
                <small>{hintsRemaining} LEFT</small>
              </span>
            </button>
            <HintPanel
              disabled={gameplayLocked || activePuzzleId !== null}
              hintsRemaining={hintsRemaining}
              objectiveTitle={objective.title}
              onClose={() => setHintPanelOpen(false)}
              onReveal={revealCurrentHint}
              open={hintPanelOpen}
              notice={hintNotice}
              revealedHint={hintForObjective}
            />
          </div>
        </header>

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
                  key={hotspot.id}
                  hotspot={hotspot}
                  isCollecting={hotspot.collectsItemId === collectingItemId}
                  isComplete={
                    hotspot.puzzleIds !== undefined &&
                    hotspot.puzzleIds.length > 0 &&
                    hotspot.puzzleIds.every(isPuzzleSolved)
                  }
                  isExitReady={
                    hotspot.kind === "exit" && isExitAvailable(hotspot)
                  }
                  onSelect={selectHotspot}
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

        <section aria-label="Game controls and status" className="game-footer">
          <div
            aria-atomic="true"
            aria-live="polite"
            className="game-objective"
            role="status"
          >
            <div className="game-objective-copy">
              <span className="game-objective-kicker">CURRENT OBJECTIVE</span>
              <strong>{objective.title}</strong>
              <p>{objective.description}</p>
            </div>
            <span className="game-objective-step">
              STEP {objective.step} <span>/</span> {objective.total}
            </span>
          </div>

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
                    disabled={gameplayLocked}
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
            data-tone={feedbackTone}
            role="status"
          >
            <span className="game-feedback-mark" />
            <div>
              <strong>{feedback?.title ?? "INTERACTION GUIDE"}</strong>
              <p>
                {feedback?.description ??
                  "Select a glowing object to inspect it. Collect useful items, then select one before using it on a matching mechanism."}
              </p>
            </div>
          </div>
        </section>
      </div>
      {roomTransition && gameStatus === "playing" ? (
        <TransitionOverlay
          objectiveDescription={
            transitionObjective
              ? `${transitionObjective.title}: ${transitionObjective.description}`
              : null
          }
          transition={roomTransition}
        />
      ) : null}
      {isVictory ? (
        <VictoryOverlay
          hintsUsed={hintsUsed}
          onPlayAgain={onRestart}
          timeRemaining={remainingSeconds}
        />
      ) : null}
      {isGameOver ? <GameOverOverlay onRestart={onRestart} /> : null}
      {renderActivePuzzle()}
    </main>
  );
}
