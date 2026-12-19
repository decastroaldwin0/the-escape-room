"use client";

import { useState, type FormEvent } from "react";
import type { PuzzleDefinition } from "../data/puzzles";

type SecurityTerminalDefinition = Extract<
  PuzzleDefinition,
  { kind: "security-code" }
>;
type CircuitDefinition = Extract<PuzzleDefinition, { kind: "sequence" }>;
type FinalAccessDefinition = Extract<PuzzleDefinition, { kind: "keypad" }>;

export function SecurityTerminalPuzzle({
  definition,
  onSolve,
}: {
  definition: SecurityTerminalDefinition;
  onSolve: () => void;
}) {
  const [enteredCode, setEnteredCode] = useState("");
  const [error, setError] = useState("");
  const [errorVersion, setErrorVersion] = useState(0);
  const [isSolved, setIsSolved] = useState(false);

  function verifyCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (enteredCode !== definition.code) {
      setError("Access denied. Recheck the camera timestamps and try again.");
      setErrorVersion((version) => version + 1);
      setEnteredCode("");
      return;
    }

    setError("");
    setIsSolved(true);
    onSolve();
  }

  return (
    <div className="puzzle-panel puzzle-terminal-panel">
      <p className="puzzle-instructions">
        Review the surveillance records in timestamp order to recover the
        four-digit access sequence.
      </p>
      <ol aria-label="Surveillance records" className="puzzle-record-list">
        {definition.records.map((record) => (
          <li className="puzzle-record" key={`${record.timestamp}-${record.camera}`}>
            <time>{record.timestamp}</time>
            <strong>{record.camera}</strong>
            <span>{record.observation}</span>
          </li>
        ))}
      </ol>
      {!isSolved ? (
        <form className="puzzle-code-form" onSubmit={verifyCode}>
          <label htmlFor="security-access-code">Security access sequence</label>
          <div className="puzzle-code-entry">
            <input
              autoComplete="off"
              id="security-access-code"
              inputMode="numeric"
              maxLength={definition.code.length}
              onChange={(event) =>
                setEnteredCode(event.target.value.replace(/\D/g, ""))
              }
              pattern="[0-9]*"
              value={enteredCode}
            />
            <button disabled={enteredCode.length !== definition.code.length} type="submit">
              VERIFY
            </button>
          </div>
          {error ? (
            <p className="puzzle-error" key={errorVersion} role="alert">
              {error}
            </p>
          ) : null}
        </form>
      ) : (
        <div aria-live="polite" className="puzzle-success">
          <strong>{definition.successTitle}</strong>
          <p>{definition.successMessage}</p>
          <p>{definition.revealedClue}</p>
        </div>
      )}
    </div>
  );
}

export function CircuitPuzzle({
  definition,
  onSolve,
}: {
  definition: CircuitDefinition;
  onSolve: () => void;
}) {
  const [enteredSequence, setEnteredSequence] = useState<number[]>([]);
  const [error, setError] = useState("");
  const [errorVersion, setErrorVersion] = useState(0);
  const [isSolved, setIsSolved] = useState(false);

  function pressSwitch(switchNumber: number) {
    if (isSolved) return;

    if (switchNumber !== definition.sequence[enteredSequence.length]) {
      setEnteredSequence([]);
      setError("Incorrect circuit order. The sequence has reset.");
      setErrorVersion((version) => version + 1);
      return;
    }

    const nextSequence = [...enteredSequence, switchNumber];
    setEnteredSequence(nextSequence);
    setError("");

    if (nextSequence.length === definition.sequence.length) {
      setIsSolved(true);
      onSolve();
    }
  }

  return (
    <div className="puzzle-panel puzzle-circuit-panel">
      <p className="puzzle-instructions">
        Follow the switch order recovered from the Security Office terminal.
      </p>
      <div
        aria-label={`${enteredSequence.length} of ${definition.sequence.length} switches activated`}
        className="puzzle-sequence-progress"
        role="status"
      >
        {definition.sequence.map((_, index) => (
          <span className={enteredSequence[index] ? "is-entered" : ""} key={index}>
            {enteredSequence[index] ?? "—"}
          </span>
        ))}
      </div>
      <div className="puzzle-switch-grid">
        {[1, 2, 3, 4].map((switchNumber) => (
          <button
            aria-label={`Activate switch ${switchNumber}`}
            className={
              enteredSequence.includes(switchNumber)
                ? "puzzle-switch is-active"
                : "puzzle-switch"
            }
            disabled={isSolved}
            key={switchNumber}
            onClick={() => pressSwitch(switchNumber)}
            type="button"
          >
            <span className="puzzle-switch-indicator" />
            <strong>{switchNumber}</strong>
          </button>
        ))}
      </div>
      {error ? (
        <p className="puzzle-error" key={errorVersion} role="alert">
          {error}
        </p>
      ) : null}
      {isSolved ? (
        <div aria-live="polite" className="puzzle-success">
          <strong>{definition.successTitle}</strong>
          <p>{definition.successMessage}</p>
        </div>
      ) : null}
    </div>
  );
}

export function FinalAccessPuzzle({
  definition,
  onSolve,
}: {
  definition: FinalAccessDefinition;
  onSolve: () => void;
}) {
  const [enteredCode, setEnteredCode] = useState("");
  const [error, setError] = useState("");
  const [errorVersion, setErrorVersion] = useState(0);
  const [isSolved, setIsSolved] = useState(false);

  function enterDigit(digit: string) {
    if (isSolved || enteredCode.length >= definition.code.length) return;

    const nextCode = enteredCode + digit;
    setEnteredCode(nextCode);
    setError("");

    if (nextCode.length === definition.code.length) {
      if (nextCode === definition.code) {
        setIsSolved(true);
        onSolve();
      } else {
        setEnteredCode("");
        setError("Access denied. Clear your attempt and try the reversed sequence.");
        setErrorVersion((version) => version + 1);
      }
    }
  }

  function clearCode() {
    setEnteredCode("");
    setError("");
  }

  return (
    <div className="puzzle-panel puzzle-keypad-panel">
      <p className="puzzle-instructions">{definition.instructions}</p>
      <div
        aria-label={`${enteredCode.length} of ${definition.code.length} digits entered`}
        className="puzzle-keypad-display"
        role="status"
      >
        {enteredCode || "----"}
      </div>
      <div className="puzzle-keypad">
        {["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"].map((digit) => (
          <button
            aria-label={`Enter ${digit}`}
            disabled={isSolved}
            key={digit}
            onClick={() => enterDigit(digit)}
            type="button"
          >
            {digit}
          </button>
        ))}
        <button
          className="puzzle-keypad-clear"
          disabled={isSolved}
          onClick={clearCode}
          type="button"
        >
          CLEAR
        </button>
      </div>
      {error ? (
        <p className="puzzle-error" key={errorVersion} role="alert">
          {error}
        </p>
      ) : null}
      {isSolved ? (
        <div aria-live="polite" className="puzzle-success">
          <strong>{definition.successTitle}</strong>
          <p>{definition.successMessage}</p>
        </div>
      ) : null}
    </div>
  );
}
