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
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Imported website
- Keep imported page markup and interaction state in the content route; preserve captured CSS and media separately to retain source fidelity.
- Keep the WhatsApp order draft in React state; no server or persistent customer data is needed for this external handoff.

## Alitas site architecture
- The page is the original Alitas React source ported as `.jsx` modules under `src/components`, `src/context`, `src/data`, `src/lib`, `src/hooks` (allowJs, checkJs off) — why: keeps the user's original code verbatim and easy to diff.
- `src/routes/index.tsx` renders `AlitasApp` client-only (ClientOnly + lazy) — why: canvas, Web Audio, Lenis and localStorage are browser-only.
- The captured `src/styles/site.css` stays injected as unlayered CSS and provides the original Tailwind v3 classes; prefer class names already used by the original code, since new v4 utilities lose to it on conflicts.
- Sounds are synthesized in `src/lib/sfx.js` (no audio files) and stay silent until the visitor turns sound on.
- Store hours and the WhatsApp order message are rules covered by `src/test/alitas-rules.test.ts`.
