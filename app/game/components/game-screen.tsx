"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { gameConfig } from "../data/game-config";
import { hintsByObjective } from "../data/hints";
import {
  getInventoryItem,
  type InventoryItem,
  type InventoryItemId,
} from "../data/items";
import { getCurrentObjective } from "../data/objectives";
import { puzzleDefinitions, type PuzzleId } from "../data/puzzles";
import { rooms, type RoomHotspot } from "../data/rooms";
import { useHints } from "../hooks/use-hints";
import { useInventory } from "../hooks/use-inventory";
import { usePuzzleProgress } from "../hooks/use-puzzle-progress";
import { formatTime } from "../lib/format";
import { resolveItemUse } from "../lib/item-usage";
import {
  clearSaveGame,
  consumeNewGameIntent,
  createSaveGame,
  readSaveGame,
  writeSaveGame,
  type SaveGame,
} from "../lib/save-game";
import { GameHeader } from "./game-header";
import { GameOverScreen } from "./game-over-screen";
import { InteractionPanel } from "./interaction-panel";
import { InventoryPanel } from "./inventory-panel";
import { ObjectivePanel } from "./objective-panel";
import { PuzzleModal } from "./puzzle-modal";
import { RoomView } from "./room-view";
import { TransitionOverlay } from "./transition-overlay";
import type {
  Feedback,
  GameStatus,
  RevealedHint,
  RoomTransition,
  TransitionPhase,
} from "./types";
import { VictoryScreen } from "./victory-screen";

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
  // With cacheComponents enabled, Next.js preserves /game in <Activity>.
  // Keying by bfcacheId remounts cleanly on fresh push/replace navigations
  // (e.g. Main Menu -> New Game / Start Fresh) instead of showing stale
  // victory, game-over, or mid-run state.
  const { bfcacheId } = useRouter();
  return <GameScreenContent key={bfcacheId} mode={mode} />;
}

function GameScreenContent({ mode }: { mode: "new" | "continue" }) {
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
          setSessionKey((current) => current + 1);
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
        <GameHeader
          gameplayLocked={gameplayLocked}
          hintNotice={hintNotice}
          hintPanelOpen={hintPanelOpen}
          hintsDisabled={gameplayLocked || activePuzzleId !== null}
          hintsRemaining={hintsRemaining}
          isTimerWarning={isTimerWarning}
          objectiveTitle={objective.title}
          onCloseHintPanel={() => setHintPanelOpen(false)}
          onRevealHint={revealCurrentHint}
          onToggleHintPanel={toggleHintPanel}
          revealedHint={hintForObjective}
          roomIndex={roomIndex}
          roomTitle={room.title}
          timerDisplay={timerDisplay}
        />

        <RoomView
          collectingItemId={collectingItemId}
          gameplayLocked={gameplayLocked}
          isExitAvailable={isExitAvailable}
          isPuzzleSolved={isPuzzleSolved}
          onSelectHotspot={selectHotspot}
          room={room}
          roomIndex={roomIndex}
          visibleHotspots={visibleHotspots}
        />

        <section aria-label="Game controls and status" className="game-footer">
          <ObjectivePanel objective={objective} />
          <InventoryPanel
            collectedItemIds={collectedItemIds}
            disabled={gameplayLocked}
            onSelectItem={selectInventoryItem}
            selectedItemId={selectedItemId}
          />
          <InteractionPanel feedback={feedback} />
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
        <VictoryScreen
          hintsUsed={hintsUsed}
          onPlayAgain={onRestart}
          timeRemaining={remainingSeconds}
        />
      ) : null}
      {isGameOver ? <GameOverScreen onRestart={onRestart} /> : null}
      {activePuzzleId && !gameplayLocked ? (
        <PuzzleModal
          onClose={() => setActivePuzzleId(null)}
          onSolve={completePuzzle}
          puzzleId={activePuzzleId}
        />
      ) : null}
    </main>
  );
}
