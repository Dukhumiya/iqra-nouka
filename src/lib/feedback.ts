import availableClips from "./feedback-clips.json";
import fixed from "../../scripts/narration.json";

/** Shown and spoken (clip "real-show") when the child goes to show the parents: one source for both. */
export const REAL_SHOW = fixed["real-show"];

export const CORRECT_PRAISE = "মাশাআল্লাহ! একদম ঠিক হয়েছে।";

export const GENTLE_OPENING = "কোনো সমস্যা নেই, চলো জেনে নিই।";

function clip(prefix: string, text: string) {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i++) hash = Math.imul(hash ^ text.charCodeAt(i), 16777619) >>> 0;
  return { text, audio: `${prefix}-${hash.toString(16)}` };
}

/** Identical explanations share a single offline recording across games. */
export function correctFeedback(explanation = "") {
  return clip("answer", `${CORRECT_PRAISE} ${explanation}`.trim());
}

/** A wrong quiz answer: no blame, just the right answer explained kindly. */
export function gentleFeedback(explanation = "") {
  return clip("gentle", `${GENTLE_OPENING} ${explanation}`.trim());
}

/** The kind explanation in the narrator's voice when it is recorded, else the shared gentle clip. */
export function gentleFeedbackAudio(
  explanation: string,
  fallback: string,
  available: readonly string[] = availableClips,
): string {
  const { audio } = gentleFeedback(explanation);
  return available.includes(audio) ? audio : fallback;
}

/** Only activate a recording after it has been generated and bundled. */
export function correctFeedbackAudio(
  explanation: string,
  fallback: string,
  available: readonly string[] = availableClips,
): string {
  const { audio } = correctFeedback(explanation);
  return available.includes(audio) ? audio : fallback;
}
