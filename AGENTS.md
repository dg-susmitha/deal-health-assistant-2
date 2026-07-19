<!-- LOVABLE:BEGIN -->

> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

<!-- LOVABLE:END -->

# Deal Health Assistant - Developer & Agent Guide

Welcome, AI Agent or Developer! This document outlines the purpose, architecture, file structure, styling patterns, and coding guidelines of the **Deal Health Assistant** project. Please adhere to these patterns when proposing or making changes.

---

## 🎯 Project Purpose

The **Deal Health Assistant** is a pipeline management and AI-guided sales tool. It scans CRM deals using the **MEDDPICC** qualification framework to:

1. **Identify Gaps & Inconsistencies**: Highlights discrepancies between CRM values (e.g., Close Date, Deal Amount, Next Steps) and actual sales activities (e.g., email transcripts, proposal PDFs, sync meetings).
2. **Provide Actionable AI Suggestions**: Recommends updates to deal fields based on sourced transcript/proposal snippets.
3. **Streamline Resolution**: Allows sales reps to accept or dismiss AI-suggested changes, update pipeline stages with verification checks, and chat with an interactive CRM command center.

---

## 🛠️ Technology Stack

- **Framework**: [TanStack Start](https://tanstack.com/router/v1/docs/start/overview) (SSR React Framework built on TanStack Router)
- **Routing**: [TanStack Router](https://tanstack.com/router) (Strictly typed, file-based routing)
- **Language**: TypeScript
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/)
- **UI Components**: Radix UI primitives & custom utility components (Shadcn-like structure)
- **State & Data**: React Query (`@tanstack/react-query`) + React Context/State
- **Icons**: Lucide React (`lucide-react`)
- **Package Manager**: Bun (`bunfig.toml` and `bun.lock` are configured)

---

## 📂 Project Structure & Key Files

```
├── AGENTS.md                    # This file (AI instructions)
├── package.json                 # Project dependencies & scripts
├── vite.config.ts               # Vite bundler configuration
└── src/
    ├── start.ts & server.ts     # TanStack Start SSR entrypoints
    ├── router.tsx               # TanStack Router initialization
    ├── routeTree.gen.ts         # Auto-generated route tree (DO NOT EDIT)
    ├── styles.css               # Tailwind CSS imports & global classes
    ├── routes/                  # File-based routing folder
    │   ├── __root.tsx           # Global application layout shell
    │   └── index.tsx            # Home page (loads PipelineShell)
    ├── lib/                     # Helper libraries & mock data
    │   ├── pipeline-data.ts     # Core Types (Deal, Issue, Stage) & Mock Data
    │   └── utils.ts             # Tailwind class merging (cn helper)
    └── components/              # Reusable React components
        ├── ui/                  # Basic UI primitives (Button, Input, Card, etc.)
        └── pipeline/            # Core dashboard/pipeline components
            ├── PipelineShell.tsx    # Dashboard core container
            ├── DealsTable.tsx       # Deal listing grid
            ├── DealDetailView.tsx   # MEDDPICC checklist, issues & recommendations
            ├── StageGateModal.tsx   # Interstitial modal for stage transitions
            ├── CommandCenter.tsx    # Copilot/interactive AI chat interface
            ├── ActionCard.tsx       # Individual recommendation card
            └── ResolveDrawer.tsx    # Drawers/popups for issue resolution
```

---

## 🎨 Styling & Design Guidelines

- **Tailwind CSS v4**: Use utility classes directly. Custom styling should go in `src/styles.css` if needed, but Tailwind classes are preferred.
- **Rich Aesthetics**: The app features a premium dark/sleek theme. Ensure new components use clean margins, soft borders (`border-border`), smooth hover transitions, and glassmorphism where applicable.
- **Spacing & Layout**: Maintain responsive flex and grid layouts. Maximize scannability with subtle typography scales (e.g., muted labels, bold headers).
- **Animations**: Use Tailwind's transition classes (`transition-all duration-300`) to animate hover states, disclosures, and modal transitions.

---

## ⚙️ Coding Patterns & Rules

### 1. File-Based Routing (TanStack Router)

- Define new routes inside `src/routes/`.
- **Do not** create custom routing systems. TanStack Router automatically scans files in `src/routes/` and generates `src/routeTree.gen.ts`.
- Always import `createFileRoute` from `@tanstack/react-router`.
- Use the `<Outlet />` component in parent routes/layouts to render child routes.

### 2. Mock Data & Mutation Patterns

- Domain-specific types and initial data live in [pipeline-data.ts](file:///Users/susmi-jayant/Projects/deal-health-assistant/src/lib/pipeline-data.ts).
- For client-side state updates (e.g., updating a deal's stage or resolving issues), make sure state transitions are clean, and update parent states reactively to avoid stale views.

### 3. Verification & UI Checklists

- Stage transitions must check validation gates configured in [StageGateModal.tsx](file:///Users/susmi-jayant/Projects/deal-health-assistant/src/components/pipeline/StageGateModal.tsx).
- When a user moves a deal to a new stage, display the stage gate modal if required criteria (e.g., missing Economic Buyer, decision criteria) are not yet fulfilled.

---

## ⚠️ Important Constraints

1. **Never edit `src/routeTree.gen.ts` manually**: It is generated by Vite during the dev/build server run.
2. **Git History**: Do not force-push, rebase, or squash commits already pushed to the remote branch, as it breaks sync with Lovable.
3. **Preserve Error Reporting**: Do not delete or modify error boundaries and reporting in `src/lib/error-capture.ts` or related files.
