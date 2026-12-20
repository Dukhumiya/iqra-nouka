# Roadmap

All ten games and the seven Arabic-preparation games are built and playable. Current work and review items:

- [x] Added home-screen installation metadata, local app icons and parent instructions. Browser-checked manifest/icon loading, mobile layout, simulated install events and absence of service workers; all 30 tests pass. Actual phone installation awaits publishing and an Android/iOS device check.

- [x] Updated all 17 human-character illustrations with white Islamic caps; the head-wiping demonstration keeps the cap removed beside the child. Inspected all source illustrations across ten games and all edited pictures; browser-checked all 20 illustrated wudu/namaz lesson displays. No female human figures are currently present.

- [x] Unified Islamic correct-answer praise and letter explanations; tested all pick rounds and quizzes in the first letters/adab lessons, including a wrong letter and the exact Alif teaching explanation
- [x] Replaced all 319 Bangla narration and explanation clips with the standard South Asian Bengali male voice (no clone or ElevenLabs). All decoded and hash-checked; 86 teaching explanations activated; 33 tests pass. Browser playback verified on home and all ten games, letters answers/quiz and unchanged qari recitation. Full batch cost: 2.732 Lovable credits (samples/transcription extra). Exact Bangladeshi accent and every spoken word still need owner listening review.

- [x] Movement: letters write themselves (28), letter garden blooms, Noor's light follows the voice, namaz and wudu steps move, calm motion on every game cover. Browser-checked letters, namaz, wudu and home.
- [ ] Qari/teacher to confirm the pen-stroke order of the 28 letters (`scripts/letter-strokes.py`), and an alem the in-between namaz/wudu pictures
- [ ] Lip sync waits on the scholars' decision about showing faces

- [ ] Alem review of all religious wording, transliterations, meanings and citations in `src/games/` before publishing
- [ ] Owner to confirm permission/licence for the bundled Al-Husary recitation clips (from everyayah.com), or supply their own qari recordings
- [x] Connect the owner's ElevenLabs account and confirm the supplied clone is accessible
- [x] Owner approved three Bangla samples; all three were generated with the supplied clone and Eleven v3, decoded successfully, and delivered in Files (provider reported 66 credits total)
- [x] Owner confirmed the clone matches; requested gentler, slower delivery like a madrasa ustad teaching a child, not an aggressive marketing tone
- [x] Generate revised greeting and wudu samples with the same clone and Eleven v3, gentle/warm/patient cues and speed 0.85; both decode successfully (provider reported 69 credits total)
- [x] Try owner's alternative voice `713Bv3p3NNV0DJn7YgBo` (Valf - Natural Bengali Story Narrator); generate and deliver greeting and wudu samples with the same gentle cues and speed 0.85, both decode successfully (provider reported 69 credits total)
- [x] Owner listened to the alternative voice samples and explicitly chose this voice for the app; preserve the approved gentle teaching delivery
- [x] Owner approved the full batch from their ElevenLabs account (estimated 9,250 provider credits; safe budget 24,000 before retries)
- Earlier ElevenLabs replacement request is superseded by the approved standard Bengali male voice plan; no paid ElevenLabs account or clone is needed.
- [x] Added the "আরবি ও কুরআন পাঠের প্রস্তুতি" category: seven games (harakat, joining, sukun-shadda, first-words, makhraj, quran-words, arabic-numbers) from the owner's brief. All seven played start to finish at 390px in the browser; 39 tests pass. No narration clips exist for them by the owner's instruction (listen buttons are silent); all are `verified: false` pending alem/qari review. `eslint .` still reports the project's older prettier formatting errors; the new files lint clean.
- [ ] Owner asked for narration for the seven Arabic-preparation games in the same male voice, with matching right/wrong answer audio. Spoken lines (`say`, no Arabic script) and wrong-answer `gentle-*` clips are wired; 217 clips are being generated to /tmp/noor-male-batch2/clips. Still to do: verify, install into public/audio, merge into scripts/male-narration-manifest.json and src/lib/feedback-clips.json, then run tests (arabic-prep and narration-assets tests fail until the clips are installed) and /tmp/browser/prep-audio/check.py.
- [ ] Next phases from the owner's plan: parent area with their own Supabase and Cloudflare publishing
