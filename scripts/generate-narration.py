"""Offline, resumable ElevenLabs batch. Never called by the children's app.

Run bun scripts/narration.ts > /tmp/narration.json, then:
python3 scripts/generate-narration.py /tmp/narration.json /tmp/noor-voice
Outputs stay staged until every clip has passed decoding checks.
"""
import concurrent.futures
import hashlib
import json
import os
from pathlib import Path
import subprocess
import sys
import threading
import urllib.error
import urllib.request

VOICE = "713Bv3p3NNV0DJn7YgBo"
SETTINGS = {"stability": 0.5, "similarity_boost": 0.75, "style": 0.0,
            "use_speaker_boost": True, "speed": 0.85}
CUE = "[gentle, warm, patient] "
MAX_CHARACTERS = 24000


def main():
    lines = json.loads(Path(sys.argv[1]).read_text())
    out = Path(sys.argv[2])
    out.mkdir(parents=True, exist_ok=True)
    key = os.environ.get("ELEVENLABS_API_KEY")
    if not key:
        raise SystemExit("ElevenLabs credential unavailable")
    if sum(len(CUE + text) for text in lines.values()) > MAX_CHARACTERS:
        raise SystemExit("Batch exceeds approved character budget")
    if any(not clip or "/" in clip or ".." in clip for clip in lines):
        raise SystemExit("Only Bangla clip IDs are permitted; never qari recordings")
    failed = threading.Event()

    def generate(item):
        clip, text = item
        body = {"text": CUE + text, "model_id": "eleven_v3", "language_code": "bn",
                "voice_settings": SETTINGS}
        fingerprint = hashlib.sha256(json.dumps(body, sort_keys=True).encode()).hexdigest()
        target, meta = out / f"{clip}.mp3", out / f"{clip}.json"
        if target.exists() and meta.exists():
            saved = json.loads(meta.read_text())
            if saved["fingerprint"] == fingerprint:
                print(f"REUSE {clip}", flush=True)
                return saved
            raise RuntimeError(f"Existing clip has different settings: {clip}")
        if failed.is_set():
            return None
        request = urllib.request.Request(
            f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE}?output_format=mp3_44100_128",
            data=json.dumps(body).encode(),
            headers={"xi-api-key": key, "Content-Type": "application/json"}, method="POST")
        try:
            with urllib.request.urlopen(request, timeout=180) as response:
                audio = response.read()
                if "audio" not in response.headers.get("Content-Type", "") or not audio:
                    raise RuntimeError("Provider returned no audio")
                cost = response.headers.get("character-cost")
            target.write_bytes(audio)
            subprocess.run(["ffmpeg", "-v", "error", "-i", str(target), "-f", "null", "-"], check=True, capture_output=True)
            duration = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", str(target)]))
            if duration <= 0:
                raise RuntimeError("Empty decoded audio")
            result = {"id": clip, "voice": VOICE, "fingerprint": fingerprint,
                      "characters": len(body["text"]), "charged_characters": int(cost) if cost else None,
                      "duration": duration, "sha256": hashlib.sha256(audio).hexdigest()}
            meta.write_text(json.dumps(result, indent=2))
            print(f"OK {clip} duration={duration:.2f} cost={cost}", flush=True)
            return result
        except Exception as error:
            failed.set()
            detail = error.read().decode() if isinstance(error, urllib.error.HTTPError) else str(error)
            (out / f"{clip}.failure.json").write_text(json.dumps({"id": clip, "error": detail}))
            print(f"FAILED {clip}: {detail}; no automatic retries", flush=True)
            return None

    with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:
        results = list(pool.map(generate, lines.items()))
    complete = [r for r in results if r]
    summary = {"voice": VOICE, "model": "eleven_v3", "settings": SETTINGS,
               "expected": len(lines), "completed": len(complete),
               "charged_characters": sum(r["charged_characters"] or 0 for r in complete),
               "clips": complete}
    (out / "manifest.json").write_text(json.dumps(summary, indent=2))
    print(json.dumps({k: v for k, v in summary.items() if k != "clips"}), flush=True)
    if len(complete) != len(lines):
        raise SystemExit(1)


if __name__ == "__main__":
    main()