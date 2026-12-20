import availableClips from "./feedback-clips.json";

export const CORRECT_PRAISE = "মাশাআল্লাহ! একদম ঠিক হয়েছে।";

/** Identical explanations share a single offline recording across games. */
export function correctFeedback(explanation = "") {
  const text = `${CORRECT_PRAISE} ${explanation}`.trim();
  let hash = 2166136261;
  for (let i = 0; i < text.length; i++) hash = Math.imul(hash ^ text.charCodeAt(i), 16777619) >>> 0;
  return { text, audio: `answer-${hash.toString(16)}` };
}

/** Only activate a recording after it has been generated and bundled. */
export function correctFeedbackAudio(explanation: string, fallback: string, available: readonly string[] = availableClips): string {
  const { audio } = correctFeedback(explanation);
  return available.includes(audio) ? audio : fallback;
}