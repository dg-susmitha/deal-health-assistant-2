## Goal

Build an interactive, frontend-only prototype of an agentic data quality platform layered on a Salesloft-style Deals pipeline. Focus: an AE opening a deal's "Data Health Issues" and resolving each issue with AI-suggested values.

No backend, no auth, no persistence — mock data in-memory. Single route at `/` replacing the placeholder.

## Layout (matches screenshot aesthetic)

```text
┌─────────────────────────────────────────────────────────────┐
│  [S.]  Deals ▾           🔍  🔔  💬  ⚡  ?  ⚙  Kevin ▾      │
├────┬────────────────────────────────────────────────────────┤
│ 🏠 │  Pipeline | Forecast | Analytics                       │
│ 🚀 │  ┌──────────────────────────────────────────────────┐  │
│ 🏢 │  │ My Dashboard ▾   77 · 12.7M   52 · 6.7M   ...   │  │
│ 👤 │  │ [Close Date: This Month] [Owner: You] [Stage…]  │  │
│ ✉  │  ├──────────────────────────────────────────────────┤  │
│ 📞 │  │ DEAL │ STAGE │ ISSUES │ SCORE │ AMOUNT │ CLOSE  │  │
│ 📄 │  │ Shopify - ENT      ▓▓▓▓░ ⚠2  88  $530K  Jan 2  │  │
│ 📊 │  │ HighRadius - EXP   ▓▓▓░░ ⚠1  75  $610K  Feb 4  │  │
│    │  │ Pendo - New Deal   ▓▓░░░  0  65  $210K  Feb 22 │  │
│    │  │ HubSpot - Renewal  ▓▓▓▓░ ⚠2  88  $865K  Jan 20 │  │
│    │  │ Snowflake - ENT    ▓▓▓▓▓ ⚠1  92  $1.2M  Feb 8  │  │
│    │  └──────────────────────────────────────────────────┘  │
└────┴────────────────────────────────────────────────────────┘
```

Clicking a ⚠ badge (issues > 0) slides in a right drawer overlaying the table.

## Data (mock, in-memory)

5 deals: Shopify, HighRadius, Pendo, HubSpot, Snowflake — each with name, stage (Qualifying/Developing/Negotiating), stage % for progress bar, score, amount, close date, and an `issues[]` array (0, 1, or 2 items).

Each issue: `{ id, title, context, aiSuggestion, sourceLabel, sourceUrl, field }`. Examples:

- "Missing Economic Buyer for Negotiating stage" → suggest "Sarah Jenkins" from recent emails, source: "Email thread — Re: Contract terms (Jul 14)".
- "Close Date is in the past" → suggest "Feb 28, 2026" based on last meeting notes.
- "Amount missing decision-maker sign-off" → suggest "$610,000" from proposal doc.

## Drawer (`ResolveDrawer`)

- Slides in from right (~480px wide), backdrop dims table.
- Header: deal name + subheader "What you need to update to move this deal forward."
- Body: list of `ActionCard`s (one per unresolved issue).
- Footer (sticky): "Last synced with Salesforce: 12 mins ago" + small refresh icon button that spins for 1s on click.

## ActionCard

- Issue title + context line.
- AI Suggestion block: soft indigo/violet tinted panel with a small "AI" chip, the suggested value, and a "View source" link (opens a small popover showing the mock source snippet — satisfies "view source that is linked").
- Buttons: emerald "Accept & Update" (primary) + ghost "Edit Inline" (reveals an input pre-filled with the suggestion + Save/Cancel).
- Accept → sonner toast "Updated Economic Buyer to Sarah Jenkins" with an Undo action (5s); card animates out and is removed from the deal's issues; table badge count decrements. Undo restores the issue.

## Styling / theming

Update `src/styles.css` design tokens for a professional CRM palette:

- Background: near-white slate; foreground: deep slate.
- Primary/brand: emerald (matches Salesloft green in screenshot) — used for progress bars, success buttons.
- AI accent: soft violet (`--ai`, `--ai-foreground`, `--ai-bg`) — used only on AI suggestion blocks and AI chip.
- Warning: amber for issue badges > 0; muted grey pill for 0.
- Borders subtle, generous whitespace, high-contrast text. Semantic tokens only — no hardcoded colors in components.

Dark mode not in scope (screenshot is light).

## Files

- `src/routes/index.tsx` — replaces placeholder; renders `PipelinePage`.
- `src/routes/__root.tsx` — update head title/description/OG to "Pipeline — Agentic Data Quality".
- `src/styles.css` — extend tokens (emerald primary, AI violet, warning amber).
- `src/components/pipeline/PipelineShell.tsx` — sidebar + top bar + tabs + filter chips + KPI chips.
- `src/components/pipeline/DealsTable.tsx` — the table with progress bars and issue badges.
- `src/components/pipeline/ResolveDrawer.tsx` — Sheet-based right drawer.
- `src/components/pipeline/ActionCard.tsx` — issue card with AI suggestion + actions + inline edit + source popover.
- `src/lib/pipeline-data.ts` — mock deals/issues.
- `src/hooks/use-deals.ts` — small zustand-free `useState` store lifted in `PipelinePage` (accept/undo/edit).

Reuses existing shadcn components: `sheet`, `button`, `badge`, `progress`, `popover`, `input`, `sonner` (already the toast standard on this stack).

## Non-goals

- No real Salesforce sync, no auth, no DB, no AI calls — all suggestions are hardcoded per issue.
- No Forecast/Analytics tabs beyond visual presence (inert).
- Sidebar icons are decorative (inert).
