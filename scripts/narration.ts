// Prints every Bangla narration line as JSON. Run: bun scripts/narration.ts > /tmp/narration-all.json
import { narrationLines } from "./narration-lines";

console.log(JSON.stringify(narrationLines(), null, 2));
