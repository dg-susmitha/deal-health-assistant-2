export type Stage = "Qualifying" | "Proposal Sent" | "Developing" | "Negotiating" | "Closing";

export type IssueField =
  "economic_buyer" | "close_date" | "amount" | "next_step" | "decision_criteria";

export type Issue = {
  id: string;
  field: IssueField;
  title: string;
  context: string;
  currentValue: string;
  aiSuggestion: string;
  aiRationale: string;
  sourceLabel: string;
  sourceUrl: string;
  sourceSnippet: string;
};

export type Deal = {
  id: string;
  name: string;
  owner: string;
  stage: Stage;
  stageDays: number;
  score: number;
  amount: number;
  closeDate: string; // ISO
  forecast: "Commit" | "Best Case" | "Pipeline" | "Pulled In" | "Idle";
  issues: Issue[];
};

const STAGE_PROGRESS: Record<Stage, number> = {
  Qualifying: 25,
  "Proposal Sent": 40,
  Developing: 55,
  Negotiating: 75,
  Closing: 95,
};

export const stageProgress = (s: Stage) => STAGE_PROGRESS[s];

export const initialDeals: Deal[] = [
  {
    id: "d-acme",
    name: "Acme Corp — Expansion Opportunity",
    owner: "Kevin Chen",
    stage: "Qualifying",
    stageDays: 12,
    score: 85,
    amount: 1250000,
    closeDate: "2026-07-31",
    forecast: "Best Case",
    issues: [
      {
        id: "i-acme-1",
        field: "decision_criteria",
        title: "Missing decision maker title",
        context: "Low Risk: Job Title out of date.",
        currentValue: "Director of Procurement",
        aiSuggestion: "Senior Director of Procurement",
        aiRationale: "Updated from customer's email signature.",
        sourceLabel: "Customer Email Signature",
        sourceUrl: "#source-acme-sig",
        sourceSnippet: "Kind regards, Dianne Russell - Senior Director of Procurement, Acme Corp",
      },
      {
        id: "i-acme-2",
        field: "next_step",
        title: "Stale activity log",
        context: "Medium Risk: Last Activity needs update.",
        currentValue: "Send pricing options",
        aiSuggestion: "Today – Customer Discovery Meeting",
        aiRationale: "Auto-detected calendar meeting concluded today.",
        sourceLabel: "Calendar + Meeting",
        sourceUrl: "#source-acme-calendar",
        sourceSnippet: "Salesloft calendar event: Acme Corp Discovery Sync (completed)",
      },
      {
        id: "i-acme-3",
        field: "close_date",
        title: "Suggested Close Date",
        context: "High Risk: Approval Required.",
        currentValue: "July 31",
        aiSuggestion: "August 15",
        aiRationale: "Meeting Transcript: 'We expect legal approval by the second week of August.'",
        sourceLabel: "Meeting Transcript",
        sourceUrl: "#source-acme-transcript",
        sourceSnippet:
          "Dianne: 'We expect legal approval by the second week of August, probably ready to sign around August 15.'",
      },
    ],
  },
  {
    id: "d-shopify",
    name: "Shopify — Enterprise Expansion",
    owner: "Kevin Chen",
    stage: "Negotiating",
    stageDays: 32,
    score: 88,
    amount: 530000,
    closeDate: "2026-08-02",
    forecast: "Commit",
    issues: [
      {
        id: "i-shop-1",
        field: "economic_buyer",
        title: "Missing Economic Buyer",
        context:
          "Deal is in Negotiating stage but no Economic Buyer is attached to the opportunity.",
        currentValue: "—",
        aiSuggestion: "Sarah Jenkins, VP Revenue Operations",
        aiRationale: "Signed the last two proposal replies and was cc'd on the redlined MSA.",
        sourceLabel: "Email — Re: Contract terms v3 (Jul 14)",
        sourceUrl: "#source-shopify-email-14",
        sourceSnippet:
          '"Looping in Sarah Jenkins (VP RevOps) — she\'ll be signing off on procurement from our side." — Marcus Lee, Jul 14',
      },
    ],
  },
  {
    id: "d-highradius",
    name: "HighRadius — Enterprise Expansion",
    owner: "Kevin Chen",
    stage: "Developing",
    stageDays: 25,
    score: 75,
    amount: 610000,
    closeDate: "2026-09-04",
    forecast: "Best Case",
    issues: [],
  },
  {
    id: "d-pendo",
    name: "Pendo — New Business",
    owner: "Kevin Chen",
    stage: "Qualifying",
    stageDays: 12,
    score: 65,
    amount: 210000,
    closeDate: "2026-10-22",
    forecast: "Pipeline",
    issues: [],
  },
  {
    id: "d-hubspot",
    name: "HubSpot — Renewal + Upsell",
    owner: "Kevin Chen",
    stage: "Negotiating",
    stageDays: 41,
    score: 88,
    amount: 865000,
    closeDate: "2026-07-20",
    forecast: "Best Case",
    issues: [
      {
        id: "i-hub-1",
        field: "close_date",
        title: "Close Date is in the past",
        context: "Close Date (Jul 20) has already passed and the deal is still open.",
        currentValue: "Jul 20, 2026",
        aiSuggestion: "Aug 29, 2026",
        aiRationale:
          "Customer confirmed procurement freeze lifts Aug 25; verbal ack from champion.",
        sourceLabel: "Email — Re: Renewal timing (Jul 18)",
        sourceUrl: "#source-hub-email-18",
        sourceSnippet:
          '"Freeze lifts Aug 25 — we can co-sign the week of the 29th." — Priya N., Director of GTM Ops',
      },
    ],
  },
  {
    id: "d-snowflake",
    name: "Snowflake — Platform Deal",
    owner: "Kevin Chen",
    stage: "Negotiating",
    stageDays: 48,
    score: 92,
    amount: 1240000,
    closeDate: "2026-08-08",
    forecast: "Commit",
    issues: [],
  },
];

export const kpi = [
  { label: "Pipeline", count: 77, value: "USD 12.7M", tone: "muted" as const },
  { label: "Committed", count: 52, value: "USD 6.7M", tone: "success" as const },
  { label: "At risk", count: 25, value: "USD 8.0M", tone: "warning" as const },
  { label: "Slipped", count: 3, value: "USD 1.1M", tone: "destructive" as const },
];

export const fmtCurrency = (n: number) =>
  n >= 1_000_000 ? `$${(n / 1_000_000).toFixed(2)}M` : `$${(n / 1000).toFixed(0)}K`;

export const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
