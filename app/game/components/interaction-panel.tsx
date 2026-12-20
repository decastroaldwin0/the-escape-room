import type { Feedback } from "./types";

function getFeedbackTone(feedback: Feedback | null) {
  if (!feedback?.title) return "neutral";
  if (/NO EFFECT|REQUIRED|LOCKED|DENIED|ALREADY/.test(feedback.title)) {
    return "warning";
  }
  if (
    /UNLOCKED|REVEALED|INSTALLED|RESTORED|RECOVERED|COLLECTED|COMPLETE/.test(
      feedback.title,
    )
  ) {
    return "success";
  }
  return "neutral";
}

export function InteractionPanel({ feedback }: { feedback: Feedback | null }) {
  const feedbackTone = getFeedbackTone(feedback);

  return (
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
  );
}
