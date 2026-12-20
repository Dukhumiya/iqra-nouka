// Writes public/audio-index.json: the size of every voice clip, so the app can save clips for
// offline play and say how many MB a pack is. Run after adding clips: bun scripts/audio-index.ts
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";

export type AudioIndex = {
  /** Changes whenever any clip changes; names the cache the clips are kept in. */
  hash: string;
  totalBytes: number;
  /** Clip id (as playNarration takes it) to its size in bytes. */
  clips: Record<string, number>;
  /** Clip id to the start of its sha256, so unchanged clips are kept when the hash changes. */
  sums: Record<string, string>;
};

export function buildAudioIndex(root = "."): AudioIndex {
  const dir = `${root}/public/audio`;
  const ids = [
    ...readdirSync(dir)
      .filter((name) => name.endsWith(".mp3"))
      .sort()
      .map((name) => name.slice(0, -4)),
    ...readdirSync(`${dir}/qari`)
      .filter((name) => name.endsWith(".mp3"))
      .sort()
      .map((name) => `qari/${name.slice(0, -4)}`),
  ];
  const clips: Record<string, number> = {};
  const sums: Record<string, string> = {};
  for (const id of ids) {
    const bytes = readFileSync(`${dir}/${id}.mp3`);
    clips[id] = bytes.byteLength;
    sums[id] = createHash("sha256").update(bytes).digest("hex").slice(0, 8);
  }
  const hash = createHash("sha256").update(
    readFileSync(`${root}/scripts/male-narration-manifest.json`),
  );
  for (const id of ids)
    if (id.startsWith("qari/")) hash.update(`${id}:${statSync(`${dir}/${id}.mp3`).size}\n`);
  return {
    hash: hash.digest("hex").slice(0, 10),
    totalBytes: Object.values(clips).reduce((sum, bytes) => sum + bytes, 0),
    clips,
    sums,
  };
}

if (process.argv[1]?.endsWith("audio-index.ts")) {
  const index = buildAudioIndex();
  writeFileSync("public/audio-index.json", JSON.stringify(index));
  console.log(
    `${Object.keys(index.clips).length} clips, ${index.totalBytes} bytes, hash ${index.hash}`,
  );
}
