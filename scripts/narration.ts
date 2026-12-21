// Prints every Bangla narration line as JSON. Run: bun scripts/narration.ts > /tmp/narration-all.json
// With --arabic: every Arabic writing, for the Arabic voice.
import { arabicVoiceLines, narrationLines } from "./narration-lines";

const lines = process.argv.includes("--arabic") ? arabicVoiceLines() : narrationLines();
console.log(JSON.stringify(lines, null, 2));
