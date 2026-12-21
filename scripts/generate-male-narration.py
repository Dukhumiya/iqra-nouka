"""Build-time CLI speech generation; never used by the children's app.
Usage: python3 scripts/generate-male-narration.py <lines.json> <staging-dir> [--words]
--words is for the one-word answer clips (src/lib/word-clips.ts): same narrator, said alone.
--arabic is for the Arabic clips (src/lib/arabic-clips.ts, ids "ar-..."): the owner's chosen Arabic voice.
Each CLI invocation renders one clip. Resume completed clips without new charges.
"""
import concurrent.futures
import hashlib
import json
from pathlib import Path
import subprocess
import sys
import threading

MODEL = 'google/gemini-3.8-flash-tts'
VOICE = 'bn-in-podcaster-1'
STYLE = ('Speak in a gentle adult male Bengali voice, with clear standard Bengali pronunciation close to Bangladeshi Bangla. '
         'Slow, warm, patient and encouraging like a madrasa ustad teaching a young child. '
         'No advertising delivery, no music. Speak only the supplied Bengali words.')
WORD_STYLE = STYLE + ' Say only this word or short phrase, clearly and slowly, warm, with no extra words.'
CONFIG = {'speechConfig': {'languageCode': 'bn-IN', 'voiceConfig': {'voice': VOICE}}}
MAX_MILLI_CREDITS = 4800
# The owner's chosen voice for every Arabic writing in the app (2026-12-21).
ARABIC_VOICE = 'ar-001-tutor-2'
ARABIC_STYLE = ('Read in clear classical Arabic (fusha), pronouncing every vowel mark exactly as written, '
                'slowly, calmly and reverently, like a teacher of Quran reading for a young child. '
                'No music. Say only the supplied Arabic text, with no extra words.')


def main():
    global STYLE, VOICE, CONFIG
    if '--words' in sys.argv[3:]:
        STYLE = WORD_STYLE
    arabic = '--arabic' in sys.argv[3:]
    if arabic:
        VOICE, STYLE = ARABIC_VOICE, ARABIC_STYLE
        CONFIG = {'speechConfig': {'languageCode': 'ar-001', 'voiceConfig': {'voice': VOICE}}}
    lines = json.loads(Path(sys.argv[1]).read_text())
    out = Path(sys.argv[2])
    out.mkdir(parents=True, exist_ok=True)
    if any(not key or '/' in key or '..' in key for key in lines):
        raise SystemExit('Only local clip IDs allowed')
    if any(key.startswith('ar-') != arabic for key in lines):
        raise SystemExit('Arabic clips (ar-...) take --arabic; Bangla clips never do')
    lock = threading.Lock()
    stopped = threading.Event()
    spent = 0
    results = {}

    def render(item):
        nonlocal spent
        clip, text = item
        fingerprint = hashlib.sha256(json.dumps([MODEL, VOICE, STYLE, text], ensure_ascii=False).encode()).hexdigest()
        wav, mp3, meta = out / (clip + '.wav'), out / (clip + '.mp3'), out / (clip + '.json')
        if meta.exists() and mp3.exists():
            saved = json.loads(meta.read_text())
            if saved['fingerprint'] != fingerprint:
                stopped.set()
                raise RuntimeError('Settings changed for ' + clip)
            with lock:
                spent += saved['milli_credits']
                results[clip] = saved
            print('REUSE ' + clip, flush=True)
            return
        if stopped.is_set():
            return
        with lock:
            if spent >= MAX_MILLI_CREDITS - 100:
                stopped.set()
                raise RuntimeError('Stopped before credit cap')
        if wav.exists():
            stopped.set()
            raise RuntimeError('Unverified prior result exists; inspect before retrying ' + clip)
        command = ['lovable', 'audio', 'generate', '--model', MODEL, '--prompt', text,
                   '--set', 'generationConfig=' + json.dumps(CONFIG), '--set', 'speech_style=' + STYLE,
                   '--out', str(wav), '--json']
        run = subprocess.run(command, text=True, capture_output=True, timeout=600)
        print(run.stdout, end='', flush=True)
        print(run.stderr, end='', file=sys.stderr, flush=True)
        if run.returncode:
            stopped.set()
            (out / (clip + '.failure.json')).write_text(json.dumps({'stdout': run.stdout, 'stderr': run.stderr, 'code': run.returncode}))
            raise RuntimeError('Generation failed; no automatic retry: ' + clip)
        data = json.loads(run.stdout)
        job = data['job']['job']
        charged = job.get('lovable_billed_milli_credits')
        if charged is None:
            stopped.set()
            raise RuntimeError('Unknown charge; inspect ' + clip)
        with lock:
            spent += charged
        subprocess.run(['ffmpeg', '-v', 'error', '-i', str(wav), '-codec:a', 'libmp3lame', '-b:a', '96k', str(mp3)], check=True)
        subprocess.run(['ffmpeg', '-v', 'error', '-i', str(mp3), '-f', 'null', '-'], check=True)
        duration = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nk=1', str(mp3)]))
        if duration < 0.3:
            stopped.set()
            raise RuntimeError('Empty audio: ' + clip)
        saved = {'id': clip, 'fingerprint': fingerprint, 'model': MODEL, 'voice': VOICE, 'job': job['id'],
                 'milli_credits': charged, 'duration': duration, 'sha256': hashlib.sha256(mp3.read_bytes()).hexdigest()}
        meta.write_text(json.dumps(saved, indent=2))
        with lock:
            results[clip] = saved
        print(f'OK {clip} duration={duration:.2f} milli_credits={charged} total={spent}', flush=True)

    failures = []
    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
        futures = [pool.submit(render, item) for item in lines.items()]
        for future in concurrent.futures.as_completed(futures):
            try:
                future.result()
            except Exception as error:
                stopped.set()
                failures.append(str(error))
                print('FAILED ' + str(error), flush=True)
    manifest = {'model': MODEL, 'voice': VOICE, 'style': STYLE, 'expected': len(lines), 'completed': len(results),
                'milli_credits': spent, 'clips': list(results.values()), 'failures': failures}
    (out / 'manifest.json').write_text(json.dumps(manifest, indent=2))
    print(json.dumps({key: value for key, value in manifest.items() if key != 'clips'}), flush=True)
    if failures or len(results) != len(lines):
        raise SystemExit(1)


if __name__ == '__main__':
    main()
