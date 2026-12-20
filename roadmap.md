# Roadmap

All ten games are built and playable. Open items wait on the owner or an alem:

- [x] Added home-screen installation metadata, local app icons and parent instructions. Browser-checked manifest/icon loading, mobile layout, simulated install events and absence of service workers; all 30 tests pass. Actual phone installation awaits publishing and an Android/iOS device check.

- [x] Updated all 17 human-character illustrations with white Islamic caps; the head-wiping demonstration keeps the cap removed beside the child. Inspected all source illustrations across ten games and all edited pictures; browser-checked all 20 illustrated wudu/namaz lesson displays. No female human figures are currently present.

- [x] Unified Islamic correct-answer praise and letter explanations; tested all pick rounds and quizzes in the first letters/adab lessons, including a wrong letter and the exact Alif teaching explanation
- [ ] Generate and activate 86 new explanation recordings after the ElevenLabs paid-account blocker is resolved. Expanded batch: 319 clips, 31,202 characters including gentle cues; exceeds the earlier 24,000-character safe budget, so obtain revised spending approval before generation. Missing explanation recordings safely use existing generic Islamic praise until ready.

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
- [ ] Generate, decode-check and replace all 233 Bangla narration clips with the approved voice; blocked because the currently linked ElevenLabs account returned `paid_plan_required` for this library voice. Owner must upgrade that account or link an eligible paid account. No clips were generated or replaced; qari recordings remain unchanged. Resume with `scripts/generate-narration.py` after account eligibility is resolved.
- [ ] Next phases from the owner's plan: parent area with their own Supabase and Cloudflare publishing
