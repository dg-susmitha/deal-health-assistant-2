import { useState, useEffect } from "react";
import {
  X,
  Calendar,
  DollarSign,
  Clock,
  Plus,
  Search,
  Trash2,
  UserPlus,
  StickyNote,
  RefreshCw,
  Sparkles,
  Check,
  RotateCcw,
  Pencil,
  ThumbsUp,
  ThumbsDown,
  ChevronDown,
  Mail,
  Phone,
  Send,
  Reply,
  Star,
  AlertTriangle,
  ExternalLink,
  History,
} from "lucide-react";
import { toast } from "sonner";
import { initialDeals, fmtCurrency, type Deal, type Stage } from "@/lib/pipeline-data";
import { StageDropdown } from "@/components/pipeline/StageDropdown";

type Props = {
  deal: Deal;
  onClose: () => void;
  onTryAdvanceStage?: (dealId: string, targetStage: Stage) => void;
  allDeals?: Deal[];
};

type Stakeholder = {
  name: string;
  title: string;
  tag: string;
  lastEngaged: string;
};

const stakeholdersFor = (dealId: string): Stakeholder[] => {
  return [
    {
      name: "Todd Tolmac",
      title: "CEO",
      tag: "Primary Decision Maker",
      lastEngaged: "Jul 23",
    },
    {
      name: "Andy Farley",
      title: "VP of Sales",
      tag: "Economic Decision Maker",
      lastEngaged: "Jul 22",
    },
    {
      name: "Wade Warren",
      title: "Director of Sales",
      tag: "Decision Maker",
      lastEngaged: "Jul 24",
    },
    {
      name: "Mike Peterson",
      title: "Sales Development Manager",
      tag: "Evaluator",
      lastEngaged: "Jul 24",
    },
  ];
};

type OverviewField = {
  key: string;
  label: string;
  value: string;
  aiSuggestion?: string;
  source?: string;
  approved?: boolean;
};

type ActivityEmail = {
  id: string;
  from: string;
  subject: string;
  date: string;
  snippet: string;
  body: string;
};

type SmartItem = {
  key: string;
  label: string;
  value: string;
  currentValue?: string;
  category: "missing" | "incorrect" | "conflicting" | "gibberish";
  priority: "forecast" | "other";
  confidence: number;
  sourceLabel: string;
  sourceEmailId: string;
  onAccept: () => void;
};

const emails: ActivityEmail[] = [
  {
    id: "email-legal",
    from: "Marcus Lee <marcus@newdeal.io>",
    subject: "Re: Contract terms v3",
    date: "Jul 14, 2026",
    snippet: "Confirming legal review of the redlines on Aug 5…",
    body: "Hi team — confirming legal review of the redlines on Aug 5 at 2pm ET. Sarah will lead from our side and we'll circle back on the indemnity language after that. Let's keep the Feb close on track.",
  },
  {
    id: "email-wade",
    from: "Wade Warren <wade@newdeal.io>",
    subject: "Internal follow-up",
    date: "Jul 22, 2026",
    snippet: "I'll push this through with the CFO next week…",
    body: "Appreciate the walkthrough today. I'll push this through with the CFO next week and align procurement on timing.",
  },
  {
    id: "call-close",
    from: "Call transcript — Discovery follow-up",
    subject: "Discovery follow-up (call)",
    date: "Jul 17, 2026",
    snippet: "Let's lock in Feb 23rd — that gives procurement runway…",
    body: '"Let\'s lock in Feb 23rd — that gives procurement runway after the freeze lifts. Jan 20 is off the table given the holiday freeze." — customer, 00:14:22',
  },
];

export function DealDetailView({ deal, onClose, onTryAdvanceStage, allDeals }: Props) {
  const [selectedId, setSelectedId] = useState(deal.id);
  const activeDeals = allDeals && allDeals.length > 0 ? allDeals : initialDeals;
  const selected = activeDeals.find((d) => d.id === selectedId) ?? deal;

  const [stakeholders, setStakeholders] = useState<Stakeholder[]>(stakeholdersFor(selected.id));
  const [fields, setFields] = useState<Record<string, OverviewField>>({
    details: {
      key: "details",
      label: "Details",
      value:
        "Enterprise expansion opportunity. Champion is engaged and MSA redlines are in flight.",
    },
    metrics: { key: "metrics", label: "Metrics", value: "Grow YoY Pipeline" },
    economic_buyer: { key: "economic_buyer", label: "Economic Buyer", value: "Dianne Russell" },
    decision_criteria: {
      key: "decision_criteria",
      label: "Decision Criteria",
      value: "Ease of Doing Business",
    },
    decision_process: { key: "decision_process", label: "Decision Process", value: "CFO Sign-Off" },
    paper_process: { key: "paper_process", label: "Paper Process", value: "asdf / TBD??" },
    identify_pain: {
      key: "identify_pain",
      label: "Identify Pain",
      value: "Poor Service and Support",
    },
    competitor: { key: "competitor", label: "Competitor", value: "None" },
    decision_maker: {
      key: "decision_maker",
      label: "Decision Maker",
      value: selected.stage === "Proposal Sent" || selected.stage === "Negotiating" || selected.stage === "Closing" ? "Todd Tolmac" : "",
    },
    next_steps: {
      key: "next_steps",
      label: "Next Steps",
      value: "",
      aiSuggestion: "Legal review of redlines with Sarah on Aug 5",
      source: "Email — Re: Contract terms v3 (Jul 14)",
    },
    manager_notes: { key: "manager_notes", label: "Manager Notes", value: "" },
  });

  useEffect(() => {
    if (selected.stage === "Proposal Sent" || selected.stage === "Negotiating" || selected.stage === "Closing") {
      setFields((prev) => ({
        ...prev,
        decision_maker: {
          ...prev.decision_maker,
          key: "decision_maker",
          label: "Decision Maker",
          value: "Todd Tolmac",
        },
      }));
    }
  }, [selected.stage, selectedId]);

  const [closeDateApproved, setCloseDateApproved] = useState(false);
  const [closeDateValue, setCloseDateValue] = useState("Jan 20, 2024");
  const [closeDatePopoverOpen, setCloseDatePopoverOpen] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);
  const [feedback, setFeedback] = useState("");

  const [smartExpanded, setSmartExpanded] = useState(false);
  const [smartPending, setSmartPending] = useState<Record<string, boolean>>({
    close_date: true,
    amount: true,
    economic_buyer: true,
  });
  const [smartUpdateTab, setSmartUpdateTab] = useState<"approval" | "updated">("approval");

  const [activeTab, setActiveTab] = useState<
    "Overview" | "Activity" | "Meetings" | "To-Dos" | "AI Agent Recommendations"
  >("Overview");
  const [focusedEmail, setFocusedEmail] = useState<string | null>(null);

  const openSource = (emailId: string) => {
    setActiveTab("Activity");
    setFocusedEmail(emailId);
    setTimeout(() => {
      document
        .getElementById(`email-${emailId}`)
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 50);
  };

  const dismissSmart = (key: string) => {
    setSmartPending((p) => ({ ...p, [key]: false }));
    toast("Suggestion dismissed", {
      action: {
        label: "Undo",
        onClick: () => undoSmart(key),
      },
    });
  };

  const undoSmart = (key: string) => {
    if (key === "close_date") {
      setCloseDateValue("Jan 20, 2024");
      setCloseDateApproved(false);
    }
    if (key === "economic_buyer") {
      setFields((prev) => ({
        ...prev,
        economic_buyer: { ...prev.economic_buyer, value: "Dianne Russell", approved: false },
      }));
    }
    setSmartPending((p) => ({ ...p, [key]: true }));
    toast("Action undone");
  };

  const acceptField = (key: string, newValue?: string) => {
    setFields((prev) => ({
      ...prev,
      [key]: {
        ...prev[key],
        value: newValue ?? prev[key].aiSuggestion ?? prev[key].value,
        approved: true,
        aiSuggestion: undefined,
      },
    }));
    setSmartPending((p) => ({ ...p, [key]: false }));
    toast.success(`${fields[key].label} updated via AI suggestion`);
  };

  const acceptCloseDate = () => {
    setCloseDateValue("Feb 23, 2026");
    setCloseDateApproved(true);
    setCloseDatePopoverOpen(false);
    setSmartPending((p) => ({ ...p, close_date: false }));
    toast.success("Close Date updated to Feb 23, 2026");
  };

  const acceptAllSmart = () => {
    if (smartPending.close_date) acceptCloseDate();
    if (smartPending.amount) {
      setSmartPending((p) => ({ ...p, amount: false }));
      toast.success("Amount queued for CRM update");
    }
    if (smartPending.economic_buyer) acceptField("economic_buyer", "Andy Farley");
    toast.success("All AI suggestions accepted");
  };

  const submitFeedback = () => {
    if (!feedback.trim()) return;
    toast.success("Feedback recorded", { description: "This will improve future AI suggestions." });
    setFeedback("");
    setShowFeedback(false);
    setCloseDatePopoverOpen(false);
  };

  const allSmart: SmartItem[] = [
    smartPending.close_date && {
      key: "close_date",
      label: "Close Date",
      value: "Feb 23, 2026",
      currentValue: "Jan 20, 2024",
      category: "incorrect" as const,
      priority: "forecast" as const,
      confidence: 96,
      sourceLabel: "Call transcript — Jul 17",
      sourceEmailId: "call-close",
      onAccept: acceptCloseDate,
    },
    smartPending.amount && {
      key: "amount",
      label: "Amount",
      value: "USD 225,000",
      currentValue: `USD ${selected.amount.toLocaleString()}`,
      category: "conflicting" as const,
      priority: "forecast" as const,
      confidence: 89,
      sourceLabel: "Proposal — v2 pricing",
      sourceEmailId: "email-legal",
      onAccept: () => {
        setSmartPending((p) => ({ ...p, amount: false }));
        toast.success("Amount queued for CRM update");
      },
    },
    smartPending.economic_buyer && {
      key: "economic_buyer",
      label: "Economic Buyer",
      value: "Andy Farley",
      currentValue: fields.economic_buyer.value,
      category: "conflicting" as const,
      priority: "other" as const,
      confidence: 91,
      sourceLabel: "Stakeholder map + activity history",
      sourceEmailId: "email-wade",
      onAccept: () => acceptField("economic_buyer", "Andy Farley"),
    },
  ].filter(Boolean) as SmartItem[];

  const updatedByAi: SmartItem[] = [
    {
      key: "next_steps",
      label: "Next Steps",
      value: "Legal review of redlines with Sarah on Aug 5",
      currentValue: "—",
      category: "missing",
      priority: "other",
      confidence: 88,
      sourceLabel: "Email — Jul 14",
      sourceEmailId: "email-legal",
      onAccept: () => undefined,
    },
    {
      key: "paper_process",
      label: "Paper Process",
      value: "MSA redlines → legal review → procurement approval",
      currentValue: "asdf / TBD??",
      category: "gibberish",
      priority: "other",
      confidence: 84,
      sourceLabel: "Email — Jul 14",
      sourceEmailId: "email-legal",
      onAccept: () => undefined,
    },
  ];

  const smartByPriority = {
    critical: allSmart.filter((i) => i.priority === "forecast"),
    other: allSmart.filter((i) => i.priority === "other"),
  };
  const criticalCount = smartByPriority.critical.length;
  const totalSmartCount = allSmart.length + updatedByAi.length;

  const dealTitle = selected.name.split(" —")[0];

  return (
    <div className="fixed inset-0 z-50 flex bg-background">
      <aside className="hidden w-14 shrink-0 flex-col items-center gap-1 border-r border-border bg-primary py-4 md:flex">
        <button
          onClick={onClose}
          className="mb-4 grid h-9 w-9 place-items-center rounded-lg bg-primary-foreground/10 font-bold text-primary-foreground hover:bg-primary-foreground/20"
        >
          S<span className="text-warning">.</span>
        </button>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 shrink-0 items-center gap-3 border-b border-border bg-background px-6">
          <button
            onClick={onClose}
            className="grid h-8 w-8 place-items-center rounded-md hover:bg-muted"
          >
            <X className="h-4 w-4" />
          </button>
          <div className="text-sm font-semibold">Deals</div>
          <nav className="ml-6 flex h-full items-center gap-6 text-sm">
            <button className="relative h-full border-b-2 border-primary py-4 font-semibold text-foreground">
              Pipeline
            </button>
            <button className="text-muted-foreground hover:text-foreground">Forecast</button>
            <button className="text-muted-foreground hover:text-foreground">Analytics</button>
          </nav>
          <div className="ml-auto flex items-center gap-3 text-xs">
            <span className="text-muted-foreground">Exit Detail View</span>
            <button
              onClick={onClose}
              className="rounded-md border border-border px-2.5 py-1 hover:bg-muted"
            >
              Close
            </button>
          </div>
        </header>

        <div className="grid flex-1 min-h-0 grid-cols-[280px_minmax(340px,1fr)_minmax(420px,1.2fr)] overflow-hidden">
          {/* LEFT */}
          <aside className="flex flex-col overflow-hidden border-r border-border bg-background">
            <div className="flex items-center justify-between border-b border-border px-4 py-3">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                <Star className="h-3.5 w-3.5" /> Deal
              </div>
              <Search className="h-4 w-4 text-muted-foreground" />
            </div>
            <div className="flex-1 overflow-auto">
              {activeDeals.map((d) => {
                const isActive = d.id === selectedId;
                return (
                  <button
                    key={d.id}
                    onClick={() => setSelectedId(d.id)}
                    className={`flex w-full flex-col items-start gap-1 border-b border-border px-4 py-3 text-left transition-colors ${isActive ? "bg-primary/10" : "hover:bg-muted/50"}`}
                  >
                    <div className="flex w-full items-center justify-between">
                      <span className="text-sm font-semibold text-foreground">
                        {d.name.split(" —")[0]}
                      </span>
                      <span className="text-[11px] text-muted-foreground">{d.stageDays}d</span>
                    </div>
                    <span className="text-xs text-muted-foreground">Ally Raymond</span>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* MIDDLE */}
          <section className="overflow-auto bg-muted/20 p-6">
            <div className="mx-auto max-w-md">
              <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
                <div className="text-center">
                  <h2 className="text-lg font-bold text-foreground">
                    {dealTitle} - New Deal LTD -
                  </h2>
                  <p className="text-lg font-bold text-foreground">
                    ${(selected.amount / 1000).toFixed(0)}K ARR - {closeDateValue}
                  </p>
                  <div className="mt-2 text-sm text-muted-foreground">Ally Raymond</div>
                </div>

                <div className="mt-4 flex justify-center gap-2">
                  {[Trash2, UserPlus, StickyNote, RefreshCw].map((Icon, i) => (
                    <button
                      key={i}
                      className="grid h-9 w-9 place-items-center rounded-full bg-primary text-primary-foreground hover:opacity-90"
                    >
                      <Icon className="h-4 w-4" />
                    </button>
                  ))}
                </div>

                <div className="mt-5">
                  <StageDropdown
                    currentStage={selected.stage}
                    stageDays={selected.stageDays}
                    onSelect={(target) => onTryAdvanceStage?.(selected.id, target)}
                    compact
                  />
                </div>

                <div className="mt-5 space-y-3 border-t border-border pt-4 text-sm">
                  <MetaRow icon={Calendar} label="Close Date">
                    <span>{closeDateValue}</span>
                  </MetaRow>
                  <MetaRow icon={DollarSign} label="Amount">
                    <span className="font-semibold">USD {selected.amount.toLocaleString()}</span>
                  </MetaRow>
                  <MetaRow icon={Clock} label="Days Active">
                    <span>{selected.stageDays + 20} Days</span>
                  </MetaRow>
                </div>
              </div>

              {/* Stakeholders */}
              <div className="mt-5 rounded-xl border border-border bg-card p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
                    <UserPlus className="h-4 w-4" /> Stakeholders
                  </div>
                  <button className="grid h-6 w-6 place-items-center rounded-md hover:bg-muted">
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
                <div className="mt-3 space-y-3">
                  {stakeholders.map((s) => (
                    <div key={s.name} className="rounded-lg border border-border p-3">
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
                            {s.name}
                            {s.name === "Andy Farley" && (
                              <Star className="h-3 w-3 fill-warning text-warning" />
                            )}
                          </div>
                          <div className="text-xs text-muted-foreground">{s.title}</div>
                        </div>
                        <div className="text-[10px] text-muted-foreground">
                          Last engaged {s.lastEngaged}
                        </div>
                      </div>
                      <div className="mt-2 flex flex-wrap items-center gap-1.5">
                        <span className="rounded-md bg-primary/10 px-2 py-0.5 text-[10px] font-medium text-primary">
                          {s.tag}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* RIGHT */}
          <section className="flex flex-col overflow-hidden border-l border-border bg-background">
            <div className="flex items-center justify-between border-b border-border px-6">
              <nav className="flex gap-6 text-sm">
                {(["Overview", "Activity", "Meetings", "To-Dos", "AI Agent Recommendations"] as const).map(
                  (t) => (
                    <button
                      key={t}
                      onClick={() => setActiveTab(t)}
                      className={`h-11 border-b-2 whitespace-nowrap ${activeTab === t ? "border-primary font-semibold text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"}`}
                    >
                      {t}
                    </button>
                  ),
                )}
              </nav>
              <button
                onClick={onClose}
                className="grid h-8 w-8 place-items-center rounded-md text-muted-foreground hover:bg-muted"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-auto p-6">
              {activeTab === "Overview" && (
                <>
                  {totalSmartCount > 0 && (
                    <div className="mb-5 overflow-hidden rounded-lg border border-border bg-card shadow-sm">
                      {/* Collapsed header */}
                      <button
                        onClick={() => setSmartExpanded((v) => !v)}
                        className="flex w-full items-center gap-3 px-4 py-2.5 text-left hover:bg-muted/40"
                      >
                        <Sparkles className="h-4 w-4 text-indigo-600" />
                        <div className="flex-1 text-sm">
                          <span className="font-semibold text-foreground">
                            {allSmart.length} data found
                          </span>
                          <span className="ml-2 text-xs text-muted-foreground">
                            from recent activity
                          </span>
                        </div>
                        {criticalCount > 0 && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2 py-0.5 text-[10px] font-semibold text-red-700">
                            <AlertTriangle className="h-2.5 w-2.5" /> {criticalCount} critical
                          </span>
                        )}
                        {smartExpanded && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              acceptAllSmart();
                            }}
                            className="rounded-md border border-emerald-600 bg-white px-2.5 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-50"
                          >
                            Accept all
                          </button>
                        )}
                        <ChevronDown
                          className={`h-4 w-4 text-muted-foreground transition-transform ${smartExpanded ? "rotate-180" : ""}`}
                        />
                      </button>

                      {smartExpanded && (
                        <div className="border-t border-border p-3">
                          <div className="mb-3 grid grid-cols-2 rounded-lg border border-border bg-muted/40 p-1 text-xs font-semibold">
                            <button
                              onClick={() => setSmartUpdateTab("approval")}
                              className={`rounded-md px-3 py-1.5 transition-colors ${
                                smartUpdateTab === "approval"
                                  ? "bg-background text-foreground shadow-sm"
                                  : "text-muted-foreground hover:text-foreground"
                              }`}
                            >
                              Need Approval · {allSmart.length}
                            </button>
                            <button
                              onClick={() => setSmartUpdateTab("updated")}
                              className={`rounded-md px-3 py-1.5 transition-colors ${
                                smartUpdateTab === "updated"
                                  ? "bg-background text-foreground shadow-sm"
                                  : "text-muted-foreground hover:text-foreground"
                              }`}
                            >
                              Updated by AI · {updatedByAi.length}
                            </button>
                          </div>

                          {smartUpdateTab === "approval" && smartByPriority.critical.length > 0 && (
                            <PriorityGroup
                              title="Critical"
                              description="Forecast-sensitive updates like amount and close date."
                              tone="critical"
                            >
                              {smartByPriority.critical.map((it) => (
                                <SmartRow
                                  key={it.key}
                                  item={it}
                                  onDismiss={() => dismissSmart(it.key)}
                                  onSource={openSource}
                                  onUndo={() => undoSmart(it.key)}
                                  tone="critical"
                                />
                              ))}
                            </PriorityGroup>
                          )}
                          {smartUpdateTab === "approval" && smartByPriority.other.length > 0 && (
                            <PriorityGroup
                              title="Other updates"
                              description="Helpful CRM hygiene that keeps the deal record complete."
                              tone="default"
                            >
                              {smartByPriority.other.map((it) => (
                                <SmartRow
                                  key={it.key}
                                  item={it}
                                  onDismiss={() => dismissSmart(it.key)}
                                  onSource={openSource}
                                  onUndo={() => undoSmart(it.key)}
                                  tone="default"
                                />
                              ))}
                            </PriorityGroup>
                          )}
                          {smartUpdateTab === "updated" && (
                            <PriorityGroup
                              title="Updated by AI"
                              description="Auto-applied low-risk updates. Undo if needed."
                              tone="default"
                            >
                              {updatedByAi.map((it) => (
                                <UpdatedSmartRow key={it.key} item={it} onSource={openSource} />
                              ))}
                            </PriorityGroup>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  <div className="rounded-xl border border-border bg-card p-5">
                    <h3 className="mb-4 text-sm font-bold text-foreground">Deal Overview</h3>
                    <div className="divide-y divide-border">
                      {Object.values(fields).map((f) => (
                        <FieldRow
                          key={f.key}
                          field={f}
                          onAccept={() => acceptField(f.key)}
                          onDismiss={() => {
                            setFields((prev) => ({
                              ...prev,
                              [f.key]: { ...prev[f.key], aiSuggestion: undefined },
                            }));
                            setSmartPending((p) => ({ ...p, [f.key]: false }));
                            toast("Suggestion dismissed");
                          }}
                          onSource={() => openSource("email-legal")}
                        />
                      ))}
                    </div>
                  </div>
                </>
              )}

              {activeTab === "Activity" && (
                <div className="space-y-3">
                  <h3 className="text-sm font-bold text-foreground">Recent Activity</h3>
                  {emails.map((e) => (
                    <div
                      key={e.id}
                      id={`email-${e.id}`}
                      className={`rounded-lg border p-4 transition-all ${focusedEmail === e.id ? "border-indigo-500 bg-indigo-50/60 ring-2 ring-indigo-200" : "border-border bg-card"}`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <Mail className="h-3.5 w-3.5" /> {e.from}
                          </div>
                          <div className="mt-1 text-sm font-semibold text-foreground">
                            {e.subject}
                          </div>
                        </div>
                        <span className="shrink-0 text-[11px] text-muted-foreground">{e.date}</span>
                      </div>
                      <p className="mt-2 text-sm text-slate-700">{e.body}</p>
                      {focusedEmail === e.id && (
                        <div className="mt-2 inline-flex items-center gap-1 rounded-full bg-indigo-100 px-2 py-0.5 text-[10px] font-semibold text-indigo-700">
                          <Sparkles className="h-2.5 w-2.5" /> Referenced by AI suggestion
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {(activeTab === "Meetings" || activeTab === "To-Dos") && (
                <div className="rounded-xl border border-dashed border-border bg-muted/20 p-8 text-center text-sm text-muted-foreground">
                  No {activeTab.toLowerCase()} to display yet.
                </div>
              )}

              {activeTab === "AI Agent Recommendations" && (
                <div className="space-y-4 text-left p-2">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-foreground">Active AE Recommendations</h3>
                    <span className="text-[10px] text-muted-foreground bg-muted px-2 py-0.5 rounded font-bold">
                      Powered by MEDDPICC Opportunity Agent
                    </span>
                  </div>

                  <div className="space-y-4">
                    {/* Single Recommendation Card: Suggested Next Steps */}
                    <div className="rounded-xl border border-border bg-card p-5 shadow-sm space-y-4">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-2.5">
                          <span className="rounded-lg bg-indigo-50 dark:bg-indigo-950/50 p-2 text-indigo-600 dark:text-indigo-400 border border-indigo-150">
                            <Sparkles className="h-4.5 w-4.5" />
                          </span>
                          <div>
                            <h4 className="text-sm font-extrabold text-foreground">Suggested Next Steps</h4>
                            <p className="text-xs text-muted-foreground mt-0.5">
                              Suggestion: <span className="font-semibold text-foreground">Legal review of redlines with Sarah on Aug 5</span>
                            </p>
                          </div>
                        </div>
                        <span className="rounded-full bg-emerald-50 dark:bg-emerald-950/30 px-2.5 py-0.5 text-xs font-bold text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900/30">
                          88%
                        </span>
                      </div>

                      <div className="p-3 bg-slate-50 dark:bg-slate-900/60 rounded-lg border border-border flex items-center justify-between text-xs">
                        <div className="space-y-0.5">
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Suggested Field Update</span>
                          <span className="font-semibold text-indigo-700 dark:text-indigo-400">Legal review of redlines with Sarah on Aug 5</span>
                        </div>
                        <span className="text-[10px] text-muted-foreground bg-muted px-2 py-0.5 rounded font-mono">
                          Opportunity.NextSteps
                        </span>
                      </div>

                      <div className="flex items-center justify-between pt-3 border-t border-border">
                        <button
                          onClick={() => openSource("email-legal")}
                          className="text-xs text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 font-semibold flex items-center gap-1 hover:underline cursor-pointer"
                        >
                          <Mail className="h-3.5 w-3.5" />
                          <span>View email</span>
                        </button>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => {
                              setFields((prev) => ({
                                ...prev,
                                next_steps: {
                                  ...prev.next_steps,
                                  value: "Legal review of redlines with Sarah on Aug 5",
                                },
                              }));
                              toast.success("Accepted next steps recommendation!");
                            }}
                            className="bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs px-4 py-1.5 rounded-lg transition shadow-2xs cursor-pointer"
                          >
                            Accept
                          </button>
                          <button
                            onClick={() => toast.info("Suggestion dismissed")}
                            className="bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold text-xs px-3.5 py-1.5 rounded-lg border border-slate-250 dark:border-slate-700 transition cursor-pointer"
                          >
                            Dismiss
                          </button>
                          <button
                            onClick={() => toast.info("Editing suggestion...")}
                            className="bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold text-xs px-3.5 py-1.5 rounded-lg border border-slate-250 dark:border-slate-700 transition cursor-pointer"
                          >
                            Edit
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

function SmartRow({
  item,
  onDismiss,
  onSource,
  onUndo,
  tone,
}: {
  item: {
    key: string;
    label: string;
    value: string;
    currentValue?: string;
    category: "missing" | "incorrect" | "conflicting" | "gibberish";
    confidence: number;
    sourceLabel: string;
    sourceEmailId: string;
    onAccept: () => void;
  };
  onDismiss: () => void;
  onSource: (id: string) => void;
  onUndo: () => void;
  tone: "critical" | "default";
}) {
  const handleAccept = () => {
    item.onAccept();
    toast("Update accepted", {
      action: {
        label: "Undo",
        onClick: onUndo,
      },
    });
  };

  return (
    <div
      className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm ${
        tone === "critical" ? "border-red-200 bg-red-50/50" : "border-border bg-background"
      }`}
    >
      <span className="shrink-0 font-semibold text-foreground">{item.label}</span>
      <IssueTypePill category={item.category} />
      <span className="min-w-0 flex-1 truncate text-[13px] text-slate-800">
        {item.currentValue ? (
          <>
            <span className="text-muted-foreground line-through">{item.currentValue}</span>
            <span className="mx-1 text-muted-foreground">→</span>
            <span className="font-medium text-foreground">{item.value}</span>
          </>
        ) : (
          item.value
        )}
      </span>
      <span className="shrink-0 rounded-full bg-emerald-100 px-1.5 py-0.5 text-[9px] font-semibold text-emerald-700">
        {item.confidence}%
      </span>
      <button
        onClick={() => onSource(item.sourceEmailId)}
        className="shrink-0 text-[10px] text-muted-foreground hover:text-indigo-600 hover:underline"
      >
        Source
      </button>
      <button
        onClick={handleAccept}
        className="grid h-7 w-7 shrink-0 place-items-center rounded-md bg-emerald-600 text-white hover:bg-emerald-700"
        aria-label={`Accept ${item.label}`}
        title="Accept"
      >
        <Check className="h-3.5 w-3.5" />
      </button>
      <button
        onClick={onDismiss}
        className="grid h-7 w-7 shrink-0 place-items-center rounded-md border border-border bg-white text-muted-foreground hover:bg-muted hover:text-foreground"
        aria-label={`Dismiss ${item.label}`}
        title="Dismiss"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

function UpdatedSmartRow({ item, onSource }: { item: SmartItem; onSource: (id: string) => void }) {
  const [undone, setUndone] = useState(false);

  return (
    <div className="flex items-center gap-2 rounded-lg border border-border bg-background px-3 py-2 text-sm">
      <span className="shrink-0 font-semibold text-foreground">{item.label}</span>
      <IssueTypePill category={item.category} />
      <span className="min-w-0 flex-1 truncate text-[13px] text-slate-800">
        <span className="text-muted-foreground line-through">{item.currentValue}</span>
        <span className="mx-1 text-muted-foreground">→</span>
        <span
          className={undone ? "text-muted-foreground line-through" : "font-medium text-foreground"}
        >
          {item.value}
        </span>
      </span>
      <span className="shrink-0 rounded-full bg-emerald-100 px-1.5 py-0.5 text-[9px] font-semibold text-emerald-700">
        {item.confidence}%
      </span>
      <button
        onClick={() => onSource(item.sourceEmailId)}
        className="shrink-0 text-[10px] text-muted-foreground hover:text-indigo-600 hover:underline"
      >
        Source
      </button>
      <button
        onClick={() => {
          setUndone((v) => !v);
          toast(undone ? "AI update restored" : "AI update undone");
        }}
        className="grid h-7 w-7 shrink-0 place-items-center rounded-md border border-border bg-white text-muted-foreground hover:bg-muted hover:text-foreground"
        aria-label={undone ? `Restore ${item.label}` : `Undo ${item.label}`}
        title={undone ? "Restore" : "Undo"}
      >
        <RotateCcw className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

function PriorityGroup({
  title,
  description,
  children,
  tone,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
  tone: "critical" | "default";
}) {
  return (
    <div className="mb-3 last:mb-0">
      <div className="mb-2 flex items-baseline justify-between gap-3">
        <div
          className={`text-[11px] font-semibold uppercase tracking-wider ${tone === "critical" ? "text-red-700" : "text-muted-foreground"}`}
        >
          {title}
        </div>
        <div className="text-[10px] text-muted-foreground">{description}</div>
      </div>
      <div className="space-y-2">{children}</div>
    </div>
  );
}

function IssueTypePill({
  category,
}: {
  category: "missing" | "incorrect" | "conflicting" | "gibberish";
}) {
  const label =
    category === "missing"
      ? "Missing"
      : category === "incorrect"
        ? "Incorrect"
        : category === "conflicting"
          ? "Conflicting"
          : "Gibberish";

  return (
    <span className="rounded-full border border-border bg-muted px-1.5 py-0.5 text-[9px] font-medium text-muted-foreground">
      {label}
    </span>
  );
}

function MetaRow({
  icon: Icon,
  label,
  children,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2 text-muted-foreground">
        <Icon className="h-3.5 w-3.5" /> {label}
      </div>
      <div>{children}</div>
    </div>
  );
}

function FieldRow({
  field,
  onAccept,
  onDismiss,
  onSource,
}: {
  field: OverviewField;
  onAccept: () => void;
  onDismiss?: () => void;
  onSource?: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(field.aiSuggestion ?? "");
  const isEmpty = !field.value;
  const hasAI = !!field.aiSuggestion && isEmpty;

  const [showHistory, setShowHistory] = useState(false);

  // Generate mock history timeline
  const getFieldHistory = (label: string) => {
    switch (label) {
      case "Close Date":
        return [
          { time: "Just now", type: "Agent Suggestion", desc: "Economic buyer agreed target signature date (Sept 30)." },
          { time: "Today, 10:30 AM", type: "Human Edit", desc: "AE updated Close Date to June 30." },
          { time: "2 days ago", type: "Rule Triggered", desc: "Agent flagged Close Date discrepancy (June 30 vs Sept 30)." }
        ];
      case "Deal Amount":
      case "Amount":
        return [
          { time: "Today, 09:12 AM", type: "Agent Checked", desc: "Opportunity progression agent verified target budget alignment." },
          { time: "Yesterday", type: "Human Edit", desc: "Budget updated by customer finance response ($250k)." }
        ];
      case "Economic Buyer":
        return [
          { time: "Today, 11:00 AM", type: "Agent Suggestion", desc: "Gong call transcript analysis verified Gavin Belson as economic buyer." },
          { time: "2 days ago", type: "Rule Triggered", desc: "Flagged as 'Missing' by Economic Buyer validation rule." }
        ];
      case "Decision Maker":
        return [
          { time: "Jul 23, 2026 10:15 AM", type: "Kevin Approved", desc: "Kevin approved AI suggestion for Primary Decision Maker." },
          { time: "Jul 23, 2026 10:14 AM", type: "AI Suggested", desc: "AI suggested Todd Tolmac (CEO) from Email activity." }
        ];
      case "Competitor":
        return [
          { time: "2 days ago", type: "Agent Suggestion", desc: "HubSpot competitor detected from call review." }
        ];
      default:
        return [
          { time: "Just now", type: "System Audit", desc: "Checked by RevOps consistency rules." },
          { time: "3 days ago", type: "Human Edit", desc: "Value initialized by AE." }
        ];
    }
  };

  const historyEvents = getFieldHistory(field.label);
  const isDecisionMaker = field.label === "Decision Maker";

  return (
    <div className="grid grid-cols-[140px_1fr] items-start gap-4 py-2.5 relative">
      <div className="text-sm text-muted-foreground flex items-center gap-1.5 group select-none relative">
        <span>{field.label}</span>
        
        {/* Only render AI icon for Decision Maker */}
        {isDecisionMaker && (
          <div className="group/tooltip relative flex items-center">
            <button
              type="button"
              onClick={() => setShowHistory(!showHistory)}
              className="text-indigo-600 hover:text-indigo-800 transition p-0.5 rounded hover:bg-indigo-50 cursor-pointer flex items-center justify-center shrink-0"
              title="Show field audit history"
            >
              <Sparkles className="h-3.5 w-3.5 text-indigo-600 animate-pulse" />
            </button>

            {/* Hover Tooltip showing History */}
            <div className="pointer-events-none absolute left-0 bottom-full mb-2 w-72 rounded-xl border border-slate-200 bg-slate-900 p-3.5 text-[11px] text-white opacity-0 shadow-2xl transition-all duration-200 group-hover/tooltip:opacity-100 z-50 group-hover/tooltip:pointer-events-auto">
              <div className="font-bold text-indigo-300 border-b border-slate-700/80 pb-1.5 mb-2.5 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <History className="h-3.5 w-3.5 text-indigo-400" />
                  <span>History</span>
                </span>
                <span className="text-[10px] text-slate-400 font-normal">Audit Log</span>
              </div>
              <div className="space-y-2 text-slate-300">
                <div className="flex items-start gap-1.5">
                  <span className="text-indigo-400 font-bold">•</span>
                  <div>
                    <span className="font-bold text-white">AI suggested Todd</span> — <span className="text-slate-400">Email activity (Jul 23, 10:14 AM)</span>
                  </div>
                </div>
                <div className="flex items-start gap-1.5">
                  <span className="text-emerald-400 font-bold">•</span>
                  <div>
                    <span className="font-bold text-white">Kevin approved</span> — <span className="text-slate-400">Jul 23, 10:15 AM</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {showHistory && (
          <div className="absolute left-0 top-8 z-50 w-72 rounded-xl border border-slate-200 bg-white p-4 shadow-xl text-slate-800 text-left animate-fade-in space-y-3 font-sans">
            <div className="flex items-center justify-between border-b border-slate-150 pb-2">
              <span className="text-xs font-bold text-slate-900 flex items-center gap-1">
                <History className="h-3.5 w-3.5 text-indigo-600" />
                <span>{field.label} Audit History</span>
              </span>
              <button
                type="button"
                onClick={() => setShowHistory(false)}
                className="text-slate-400 hover:text-slate-600 text-xs font-black"
              >
                ✕
              </button>
            </div>
            <div className="space-y-3 max-h-48 overflow-y-auto pr-1">
              {historyEvents.map((evt, idx) => (
                <div key={idx} className="relative pl-3 border-l border-slate-200">
                  <div className="absolute -left-[4.5px] top-1.5 h-2 w-2 rounded-full bg-indigo-500 ring-2 ring-white" />
                  <div className="flex items-center justify-between text-[9px] font-bold text-slate-400">
                    <span>{evt.type}</span>
                    <span>{evt.time}</span>
                  </div>
                  <p className="text-[10.5px] text-slate-650 leading-relaxed font-semibold mt-0.5">
                    {evt.desc}
                  </p>
                </div>
              ))}
            </div>
            <div className="text-[9px] text-slate-400 text-right pt-1 border-t border-slate-100">
              Verified by AI Governance rules
            </div>
          </div>
        )}
      </div>
      <div className="text-sm">
        {hasAI ? (
          <div className="rounded-lg border border-dashed border-indigo-400 bg-indigo-50/80 p-2.5">
            <div className="flex items-start gap-1.5">
              <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-600" />
              {editing ? (
                <input
                  autoFocus
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onBlur={() => setEditing(false)}
                  className="flex-1 rounded border border-indigo-300 bg-white px-2 py-0.5 text-sm text-indigo-900 focus:border-indigo-500 focus:outline-none"
                />
              ) : (
                <span className="flex-1 text-sm font-medium text-indigo-900">
                  Suggestion: {field.aiSuggestion}
                </span>
              )}
              <span className="rounded-full bg-emerald-100 px-1.5 py-0.5 text-[9px] font-semibold text-emerald-700">
                88%
              </span>
            </div>
            <div className="mt-2 flex items-center gap-1.5 pl-5">
              <button
                onClick={onAccept}
                className="inline-flex items-center gap-1 rounded-md bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-emerald-700"
              >
                <Check className="h-3 w-3" /> Accept
              </button>
              <button
                onClick={() => (onDismiss ? onDismiss() : setEditing(false))}
                className="inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-medium text-indigo-700 hover:bg-indigo-100"
              >
                <X className="h-3 w-3" /> Dismiss
              </button>
              <button
                onClick={() => setEditing((v) => !v)}
                className="inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-medium text-indigo-700 hover:bg-indigo-100"
              >
                <Pencil className="h-3 w-3" /> Edit
              </button>
              {field.source && onSource && (
                <button
                  onClick={onSource}
                  className="ml-auto inline-flex items-center gap-1 text-[10px] text-indigo-600 hover:underline"
                >
                  <ExternalLink className="h-2.5 w-2.5" /> View email
                </button>
              )}
            </div>
          </div>
        ) : field.value ? (
          <div className="flex items-center gap-2">
            <span className={field.approved ? "font-medium text-foreground" : "text-foreground"}>
              {field.value}
            </span>
            {field.approved && (
              <span className="rounded-full bg-success/10 px-1.5 py-0.5 text-[9px] font-semibold text-success">
                AI ✓
              </span>
            )}
          </div>
        ) : (
          <span className="text-muted-foreground">Click to answer</span>
        )}
      </div>
    </div>
  );
}
