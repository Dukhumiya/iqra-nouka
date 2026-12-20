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
- [x] Added the "আরবি ও কুরআন পাঠের প্রস্তুতি" category: seven games (harakat, joining, sukun-shadda, first-words, makhraj, quran-words, arabic-numbers) from the owner's brief. All seven played start to finish at 390px in the browser; 39 tests pass. Narration was added afterwards (see below); all are `verified: false` pending alem/qari review. `eslint .` still reports the project's older prettier formatting errors; the new files lint clean.
- [x] Narration for the seven Arabic-preparation games in the same male voice: 217 clips (1.611 credits) installed, manifest now 536 clips. Narrator lines contain no Arabic script (letters and words are named in Bangla); right answers play praise + explanation, wrong quiz answers play a matching `gentle-*` explanation (first ten games keep the shared `quiz-gentle`). Browser-played every clip in all seven games at 390px; 41 tests pass. Pronunciation of Arabic names by the Bangla voice needs the owner/alem to listen.
- [x] Renamed the app to "ইকরা নৌকা" and rebuilt every screen: Hind Siliguri, river/dawn palette, shared Button/Card/Chip/ProgressBeads, own SVG game icons, river-map home with two islands, four-tab bar (`/`, `/collection`, `/listen`, `/parent`), new game screens (beads, quiz check + bottom sheet, calm reward), parent gate, sound and reduce-motion switches. All 17 games played start to finish at 360px and 414px with no sideways overflow; 53 tests pass. Sort-round up/down arrows are 48×64px (below the 64px rule in width). Header shows total stars, not today's (not stored). Real phone check still pending.
- [x] Naming finished: `src/lib/site.ts` is the one source for the name, titles and descriptions; saved progress moved from `noor-progress-v1` to `iqra-progress-v1` without loss; error page in Bangla.
- [x] Polish pass (2026-12-20): parent gate in Bangla digits with subtraction and "নতুন প্রশ্ন"; daily limit and goodbye screen removed, gentle break reminder (20/30/45/off) between screens; lesson page dots replaced by one "পাতা ২ / ৮" chip; install steps always visible with Android/iPhone tabs; unearned stickers as dashed colour outlines; landing stars outlined gold, river runs between islands into the footer water.
- [x] SEO: `seo()` on every route (canonical, og, twitter), home JSON-LD, `public/og-image.png`, `favicon.ico`, robots.txt, `/sitemap.xml` from `GAMES`; `/parent` noindex.
- [x] Policy pages /about, /privacy, /terms, /contact, /parents-note, footer links on home and listen, "নীতিমালা ও যোগাযোগ" and delete-device-data on the parent page. Visitor analytics turned off at the owner's choice.
- [x] Added the "ঈমানের মৌলিক বিষয়" category (third home island): six games (kalima, asma with two lessons, iman-house, pillars, shukr, body-gift) from the owner's brief, Arabic copied exactly and checked against the brief by script. Content only; a two-word Arabic card now fits its box (`Visual`). Kalima and iman-house played start to finish at 360px and 414px; home, collection, sitemap and page titles checked. All `verified: false` pending alem review.
- [x] Audio for the six iman games: 165 Bangla clips in the same male voice (1.246 credits), manifest now 701 clips. No Arabic script in any narration line, no recitation clips (a qari will record later). The narrator does say the kalima and its words in Bangla letters: owner/alem to decide whether that should wait for a qari instead.
- [ ] The six iman games share the plain star icon on the river map and in the collection (no new pictures were allowed in the brief); own icons can be drawn if the owner wants.
- [ ] Owner to supply: contact email and WhatsApp number (placeholders in `src/lib/site.ts`, contact page shows "শিগগিরই যোগ হবে"), the maker's name and short introduction for /about, and the final site address if it moves from https://iqranouka.lovable.app (also in `public/robots.txt`).
- [ ] `home-bye` clip and its line in `scripts/narration.json` are no longer played anywhere; kept because audio was out of scope.
- [ ] Next phases from the owner's plan: parent area with their own Supabase and Cloudflare publishing
