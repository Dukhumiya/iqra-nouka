<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- Database and login live in the owner's own Supabase account, never Lovable Cloud; code is hosted on GitHub and deployed to Cloudflare Pages/Workers. Why: owner's stated stack.
- Until that Supabase is connected, progress and scores are kept on the device only (`src/lib/progress.ts`). Why: no database in this phase.
- Fonts (`public/fonts`, declared in `src/styles.css`), images and audio are bundled in the repo (no CDN, analytics or ad scripts). Why: children's privacy, no third-party requests.
- Each game is a data module in `src/games/` rendered by the shared flow in `src/components/game/` (start → learn → play → quiz → score → real-life task). Why: all 10 games share one structure.
- A game is a list of lessons built with `defineLesson` (`src/games/define.ts`); play rounds are one of the kinds in `PlayRound` (`src/games/types.ts`), each with its own component in `src/components/game/`. Why: new games add data, not new flows.
- Bangla narration text is derived from the lesson data by `scripts/narration.ts` (fixed lines in `scripts/narration.json`); clips are `public/audio/<id>.mp3`. Why: text on screen and voice never drift apart.
- Qur'an recitation clips are a qari's recordings in `public/audio/qari/`, referenced by a step's `recitation`; narration text must not contain Qur'an wording to be recited. Why: owner's rule, tilawat is never an AI voice.
