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

## Application rules
- Keep cross-portal offer and fraud state in the index workspace; shared state makes role switching reflect the same records.
- Keep parsing, consent projection, and anonymized aggregation in the browser-safe offers module; test privacy and analysis rules independently.
- Use a configurable browser POST to the external offer API with explicit session-only demo fallback; local heuristics must never be presented as real AI or authoritative verification.
- Keep certificate receipts in URL fragments without candidate identity or compensation; browser SHA-256 checks integrity only, never employer authenticity or a digital signature.
- Keep forensic signals, illustrative salary estimates, and consent-only offer-count risk calculations in the browser-safe offers module so privacy and assumptions remain independently testable.
- Keep API configuration in the browser-safe settings hook, hydrate localStorage after mount, and persist only after hydration; saved opt-outs must override defaults without SSR mismatches or premature overwrites.
