import { useState, useMemo } from "react";
import {
  Home,
  Rocket,
  Building2,
  Users,
  Mail,
  Phone,
  FileText,
  BarChart3,
  MapPin,
  Search,
  Bell,
  MessageSquare,
  Grid3x3,
  HelpCircle,
  Zap,
  Settings,
  ChevronDown,
  RefreshCw,
  Filter,
  LayoutGrid,
  List,
  Columns3,
  Sparkles,
  Shield,
  Bot,
  X,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DealsTable } from "@/components/pipeline/DealsTable";
import { ResolveDrawer } from "@/components/pipeline/ResolveDrawer";
import { DealDetailView } from "@/components/pipeline/DealDetailView";
import { StageGateModal } from "@/components/pipeline/StageGateModal";
import { CommandCenter } from "@/components/pipeline/CommandCenter";
import { DataQualityCenter } from "@/components/pipeline/DataQualityCenter";
import { Link } from "@tanstack/react-router";
import { initialDeals, kpi, type Deal, type Issue, type Stage } from "@/lib/pipeline-data";
import { toast } from "sonner";

// Sidebar configuration with key views and icons
const primaryViews = [
  { id: "pipeline", icon: Home, tooltip: "Pipeline Dashboard" },
  { id: "data-quality", icon: Shield, tooltip: "Data Quality Center" },
  { id: "reports", icon: BarChart3, tooltip: "Reports" },
];

const secondaryIcons = [Rocket, Building2, Users, Mail, Phone, FileText, MapPin];

// Stages that require a Primary Decision Maker to enter (triggers the gate)
const GATED_STAGES: Stage[] = ["Proposal Sent"];

export function PipelineShell({
  initialView = "pipeline",
}: {
  initialView?: "pipeline" | "data-quality" | "reports";
}) {
  const [activeView, setActiveView] = useState<"pipeline" | "data-quality" | "reports">(
    initialView,
  );
  const [dealsTab, setDealsTab] = useState<"pipeline" | "forecast" | "analytics">("pipeline");
  const [isFixNowSidebarOpen, setIsFixNowSidebarOpen] = useState(false);
  const [nudgedAes, setNudgedAes] = useState<string[]>([]);
  const [incorrectCloseDateStatus, setIncorrectCloseDateStatus] = useState<
    "pending" | "approved" | "rejected"
  >("pending");
  const [editableCloseDate, setEditableCloseDate] = useState("2026-09-15");
  const [selectedNudgeIssues, setSelectedNudgeIssues] = useState<string[]>([]);
  const [isMaryBellExpanded, setIsMaryBellExpanded] = useState(true);
  const [deals, setDeals] = useState<Deal[]>(initialDeals);
  const [openDealId, setOpenDealId] = useState<string | null>(null);
  const [detailDealId, setDetailDealId] = useState<string | null>(null);
  const [stageGate, setStageGate] = useState<{ dealId: string; targetStage: Stage } | null>(null);
  const [commandOpen, setCommandOpen] = useState(false);
  const [carouselOpen, setCarouselOpen] = useState(false);
  const [isReviewAllModalOpen, setIsReviewAllModalOpen] = useState(false);
  const [carouselIndex, setCarouselIndex] = useState(0);
  const [copilotStep, setCopilotStep] = useState<1 | 2 | 3 | 4>(1);
  const dealsWithIssues = useMemo(() => deals.filter((d) => d.issues.length > 0), [deals]);
  const openDeal = deals.find((d) => d.id === openDealId) ?? null;
  const detailDeal = deals.find((d) => d.id === detailDealId) ?? null;
  const stageGateDeal = deals.find((d) => d.id === stageGate?.dealId) ?? null;
  const totalIssues = deals.reduce((n, d) => n + d.issues.length, 0);

  const advanceStage = (dealId: string, targetStage: Stage) => {
    setDeals((prev) => prev.map((d) => (d.id === dealId ? { ...d, stage: targetStage } : d)));
  };

  const tryAdvanceStage = (dealId: string, targetStage: Stage) => {
    const deal = deals.find((d) => d.id === dealId);
    if (!deal || targetStage === deal.stage) return;
    // Gate: only Pendo (Qualifying → Proposal Sent) needs a Primary Decision Maker in this demo
    const needsGate = GATED_STAGES.includes(targetStage) && deal.id === "d-pendo";
    if (needsGate) {
      setStageGate({ dealId, targetStage });
    } else {
      advanceStage(dealId, targetStage);
      toast.success(`${deal.name.split(" —")[0]} moved to ${targetStage}`);
    }
  };

  const handleAccept = (dealId: string, issue: Issue, newValue: string) => {
    const dealName = deals.find((d) => d.id === dealId)?.name ?? "";
    setDeals((prev) =>
      prev.map((d) =>
        d.id === dealId ? { ...d, issues: d.issues.filter((i) => i.id !== issue.id) } : d,
      ),
    );
    toast.success(`${issue.title.replace("Missing ", "").replace(" is stale", "")} updated`, {
      description: `${dealName.split(" —")[0]} → ${newValue}`,
      action: {
        label: "Undo",
        onClick: () => {
          setDeals((prev) =>
            prev.map((d) => (d.id === dealId ? { ...d, issues: [...d.issues, issue] } : d)),
          );
          toast("Change reverted");
        },
      },
      duration: 4000,
    });
  };

  return (
    <div className="flex min-h-screen bg-muted/40">
      {/* Sidebar */}
      <aside className="hidden w-14 shrink-0 flex-col items-center gap-1 border-r border-border bg-primary py-4 md:flex">
        <div className="mb-4 grid h-9 w-9 place-items-center rounded-lg bg-primary-foreground/10 font-bold text-primary-foreground">
          S<span className="text-warning">.</span>
        </div>

        {/* Navigation/View triggers */}
        {primaryViews.map((v) => {
          const Icon = v.icon;
          const isActive = activeView === v.id;
          const targetPath =
            v.id === "pipeline"
              ? "/"
              : v.id === "data-quality"
                ? "/data-quality-center"
                : "/reports";
          return (
            <Link
              key={v.id}
              to={targetPath}
              title={v.tooltip}
              className={`grid h-10 w-10 place-items-center rounded-md transition-colors ${
                isActive
                  ? "bg-primary-foreground/20 text-white font-semibold"
                  : "text-primary-foreground/70 hover:bg-primary-foreground/10 hover:text-primary-foreground"
              }`}
            >
              <Icon className="h-4.5 w-4.5" />
            </Link>
          );
        })}

        <div className="my-2 w-8 h-px bg-primary-foreground/20" />

        {secondaryIcons.map((Icon, i) => (
          <button
            key={i}
            className="grid h-10 w-10 place-items-center rounded-md text-primary-foreground/70 transition-colors hover:bg-primary-foreground/10 hover:text-primary-foreground"
          >
            <Icon className="h-4 w-4" />
          </button>
        ))}
      </aside>

      {/* Main column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {activeView === "data-quality" ? (
          <DataQualityCenter initialTab="overview" />
        ) : activeView === "reports" ? (
          <DataQualityCenter initialTab="reports" hideHeader={true} />
        ) : (
          <>
            {/* Top bar */}
            <header className="flex h-14 shrink-0 items-center gap-4 border-b border-border bg-background px-6">
              <button className="grid h-8 w-8 place-items-center rounded-md hover:bg-muted md:hidden">
                <List className="h-4 w-4" />
              </button>
              <div className="flex items-center gap-2 text-sm font-semibold">
                Deals <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
              </div>
              <div className="ml-auto flex items-center gap-1 text-muted-foreground">
                {[Search, Bell, MessageSquare, Grid3x3, HelpCircle, Zap, Settings].map(
                  (Icon, i) => (
                    <button
                      key={i}
                      className="grid h-8 w-8 place-items-center rounded-md hover:bg-muted hover:text-foreground"
                    >
                      <Icon className="h-4 w-4" />
                    </button>
                  ),
                )}
                <div className="ml-2 flex items-center gap-2 text-sm font-medium text-foreground">
                  <div className="grid h-7 w-7 place-items-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                    KC
                  </div>
                  Kevin
                  <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
                </div>
              </div>
            </header>

            {/* Tabs row */}
            <div className="flex items-center justify-between border-b border-border bg-background px-6">
              <nav className="flex h-11 items-center gap-6 text-sm">
                <button
                  onClick={() => setDealsTab("pipeline")}
                  className={`relative h-full font-semibold transition-all ${
                    dealsTab === "pipeline"
                      ? "border-b-2 border-primary text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  Pipeline
                </button>
              </nav>
              <div className="hidden items-center gap-3 text-xs sm:flex">
                <button className="flex items-center gap-1.5 text-muted-foreground hover:text-foreground">
                  <FileText className="h-3.5 w-3.5" /> View To-Dos
                </button>
                <button className="flex items-center gap-1.5 rounded-md border border-border bg-background px-2.5 py-1 text-foreground hover:bg-muted">
                  + Create Object
                </button>
                <button className="flex items-center gap-1.5 rounded-md border border-border bg-background px-2.5 py-1 text-foreground hover:bg-muted">
                  New Note
                </button>
              </div>
            </div>

            {dealsTab === "pipeline" ? (
              <>
                {/* Toolbar: Dashboard title + KPIs */}
                <div className="flex flex-wrap items-center gap-3 border-b border-border bg-background px-6 py-3">
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1 rounded-md border border-border p-0.5">
                      <button className="grid h-7 w-7 place-items-center rounded bg-muted text-foreground">
                        <Columns3 className="h-3.5 w-3.5" />
                      </button>
                      <button className="grid h-7 w-7 place-items-center rounded text-muted-foreground hover:bg-muted">
                        <LayoutGrid className="h-3.5 w-3.5" />
                      </button>
                      <button className="grid h-7 w-7 place-items-center rounded text-muted-foreground hover:bg-muted">
                        <List className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <button className="flex items-center gap-1.5 text-lg font-bold text-foreground">
                      My Dashboard <ChevronDown className="h-4 w-4 text-muted-foreground" />
                    </button>
                    <button className="grid h-7 w-7 place-items-center rounded-md text-muted-foreground hover:bg-muted">
                      <RefreshCw className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="ml-auto flex flex-wrap items-center gap-3">
                    {totalIssues > 0 && (
                      <div className="flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50/50 pl-3 pr-2 py-0.5 text-[11px] font-medium text-indigo-955 dark:border-indigo-900/30 dark:bg-indigo-950/20">
                        <span className="flex items-center gap-1 shrink-0 font-semibold text-indigo-750 dark:text-indigo-400">
                          <span>🤖</span>
                          <span>45 opportunities need attention</span>
                        </span>
                        <span className="h-3.5 w-px bg-indigo-200/80 dark:bg-indigo-800" />
                        <span className="text-slate-500 text-[10px] font-semibold text-rose-700 dark:text-rose-400">30 critical issues</span>
                        <span className="h-3.5 w-px bg-indigo-200/80 dark:bg-indigo-800" />
                        <button
                          type="button"
                          onClick={() => {
                            setIsReviewAllModalOpen(true);
                          }}
                          className="ml-1 rounded-full bg-indigo-600 px-2.5 py-1 text-[10px] font-semibold text-white shadow-sm hover:bg-indigo-750 active:scale-[0.97] cursor-pointer"
                        >
                          Review All
                        </button>
                      </div>
                    )}
                    {kpi.map((k) => (
                      <div
                        key={k.label}
                        className={`flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium ${
                          k.tone === "success"
                            ? "border-primary/20 bg-primary/10 text-primary"
                            : k.tone === "warning"
                              ? "border-warning/30 bg-warning-bg text-warning-foreground"
                              : k.tone === "destructive"
                                ? "border-destructive/20 bg-destructive/10 text-destructive"
                                : "border-border bg-muted text-muted-foreground"
                        }`}
                      >
                        <span className="font-bold">{k.count}</span>
                        <span className="opacity-70">{k.value}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Filter chips */}
                <div className="flex flex-wrap items-center gap-2 border-b border-border bg-background px-6 py-3">
                  {["Close Date: This Month", "Owner: You", "Stage: Any", "Deal Updates: Any"].map(
                    (f) => (
                      <button
                        key={f}
                        className="flex items-center gap-1.5 rounded-md border border-primary/20 bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary hover:bg-primary/15"
                      >
                        {f}
                        <ChevronDown className="h-3 w-3" />
                      </button>
                    ),
                  )}
                  <button className="ml-1 grid h-7 w-7 place-items-center rounded-md border border-border text-muted-foreground hover:bg-muted">
                    <Filter className="h-3.5 w-3.5" />
                  </button>
                  <div className="ml-auto text-xs text-muted-foreground">Export</div>
                </div>

                {/* Table */}
                <main className="flex-1 overflow-auto bg-background p-6">
                  <DealsTable
                    deals={deals}
                    onOpenIssues={(id) => setOpenDealId(id)}
                    onOpenDeal={(id) => setDetailDealId(id)}
                    onTryAdvanceStage={tryAdvanceStage}
                  />
                </main>
              </>
            ) : dealsTab === "forecast" ? (
              <div className="flex-1 overflow-auto bg-slate-50/50 p-6 space-y-6 text-slate-800">
                {/* Forecast Warning Banner */}
                <div className="flex items-center justify-between bg-amber-50/80 border border-amber-200 rounded-xl p-4 shadow-sm">
                  <div className="flex items-center gap-3">
                    <span className="text-xl">⚠️</span>
                    <div className="space-y-0.5 text-left">
                      <span className="text-xs font-extrabold text-slate-900 block">
                        4 Data Quality Issues found — 2 Critical
                      </span>
                      <p className="text-[11px] text-slate-500 font-medium leading-normal">
                        Critical close-date and next-step issues are introducing risk into the Q3
                        commitment forecast.
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setIsFixNowSidebarOpen(true)}
                    className="rounded bg-slate-900 hover:bg-slate-850 text-white font-bold text-xs px-4 py-2 shadow-sm transition shrink-0"
                  >
                    Fix Now
                  </button>
                </div>

                {/* Bookings / Renewals Selection Headers */}
                <div className="flex items-center justify-between">
                  <div className="flex bg-slate-200/80 p-0.5 rounded-lg border border-slate-300/60">
                    <button className="px-4 py-1.5 text-xs font-bold rounded-md bg-white text-slate-900 shadow-sm">
                      Bookings
                    </button>
                    <button className="px-4 py-1.5 text-xs font-bold rounded-md text-slate-400 hover:text-slate-700">
                      Renewals
                    </button>
                  </div>

                  <button
                    onClick={() => toast.success("Forecast report successfully submitted!")}
                    className="rounded bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-4.5 py-2 shadow transition"
                  >
                    Submit Forecast
                  </button>
                </div>

                {/* Filter Bar */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs bg-white p-3 rounded-xl border border-slate-200 shadow-sm">
                  <div className="flex flex-wrap gap-2">
                    <button className="rounded border border-slate-200 bg-white px-3 py-1.5 font-bold text-slate-700 hover:bg-slate-50 flex items-center gap-1 shadow-sm transition">
                      <span>Close Date: This Calendar Quarter</span>
                      <ChevronDown className="h-3 w-3 text-slate-400" />
                    </button>
                    <button className="rounded border border-slate-200 bg-white px-3 py-1.5 font-bold text-slate-700 hover:bg-slate-50 flex items-center gap-1 shadow-sm transition">
                      <span>Owner: Mary Bell</span>
                      <ChevronDown className="h-3 w-3 text-slate-400" />
                    </button>
                    <button className="rounded border border-slate-200 bg-white px-3 py-1.5 font-bold text-slate-700 hover:bg-slate-50 shadow-sm transition">
                      Manage Columns
                    </button>
                  </div>
                  <div className="flex items-center gap-3 text-[10px] font-bold text-slate-400">
                    <span>CRM data pulled Feb 11, 11:36 AM</span>
                    <span className="text-slate-200">|</span>
                    <a
                      href="#"
                      onClick={(e) => {
                        e.preventDefault();
                        toast.info("Exporting forecast history...");
                      }}
                      className="text-indigo-600 hover:underline"
                    >
                      Export History Report
                    </a>
                  </div>
                </div>

                {/* Main Visual Forecast Analytics */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Left Card: Team Rollup horizontal bar chart */}
                  <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
                    <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                      <div className="space-y-0.5 text-left">
                        <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider">
                          Team Rollup
                        </h4>
                        <span className="text-[10px] text-slate-400 font-bold">
                          Goal $900.00K USD
                        </span>
                      </div>
                      <span className="text-[9px] font-black text-slate-400 bg-slate-100 px-2 py-0.5 rounded">
                        48 Days Remaining
                      </span>
                    </div>

                    {/* Progress bars matching mockup */}
                    <div className="relative pt-4 pb-2 space-y-4">
                      {/* Vertical goal line */}
                      <div className="absolute top-0 bottom-0 left-[55%] border-r border-dashed border-red-500/50 z-10 flex flex-col justify-between pointer-events-none">
                        <span className="text-[8px] bg-red-50 text-red-600 font-bold border border-red-200 px-1 rounded -translate-x-1/2 -mt-4 shadow-sm">
                          Goal $900K
                        </span>
                        <span className="h-full border-r border-dashed border-red-500/20" />
                      </div>

                      {[
                        {
                          label: "Closed Won",
                          amount: "$255.00K USD",
                          percent: 28,
                          color: "bg-emerald-600",
                        },
                        {
                          label: "AI Forecast",
                          amount: "$1.62M USD",
                          percent: 85,
                          color: "bg-amber-500",
                        },
                        {
                          label: "Quarter Commit",
                          amount: "$1.20M USD",
                          percent: 65,
                          color: "bg-sky-500",
                        },
                        {
                          label: "Quarter High Forecast",
                          amount: "$1.60M USD",
                          percent: 82,
                          color: "bg-rose-500",
                        },
                      ].map((row, idx) => (
                        <div key={idx} className="space-y-1 text-xs text-left">
                          <div className="flex justify-between font-bold">
                            <span className="text-slate-500">{row.label}</span>
                            <span className="text-slate-800">{row.amount}</span>
                          </div>
                          <div className="h-3.5 bg-slate-100 rounded overflow-hidden shadow-inner">
                            <div
                              className={`h-full ${row.color} transition-all duration-700`}
                              style={{ width: `${row.percent}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Right Card: Team Rollup over time Line Chart */}
                  <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
                    <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                      <div className="space-y-0.5 text-left">
                        <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider">
                          Team Rollup Over Time
                        </h4>
                        <span className="text-[10px] text-slate-400 font-bold">
                          Historical trend line vs Target Commitment
                        </span>
                      </div>
                    </div>

                    {/* Line graph mockup */}
                    <div className="h-44 flex flex-col justify-between pt-2">
                      <div className="relative h-28 w-full border-b border-slate-200 border-l border-slate-200">
                        {/* Goal horizontal line */}
                        <div className="absolute top-[45%] left-0 right-0 border-t border-dashed border-red-500/50 z-10 flex items-center justify-end">
                          <span className="text-[8px] bg-red-50 text-red-600 font-bold border border-red-200 px-1 rounded -translate-y-1/2 shadow-sm">
                            Goal $900K
                          </span>
                        </div>

                        {/* SVG line path representation */}
                        <svg
                          className="absolute inset-0 h-full w-full"
                          viewBox="0 0 100 100"
                          preserveAspectRatio="none"
                        >
                          {/* Commit Line (blue) */}
                          <path
                            d="M 0 70 L 10 65 L 20 68 L 30 60 L 40 58 L 50 62 L 60 50 L 70 52 L 80 48 L 90 40 L 100 35"
                            fill="none"
                            stroke="#0ea5e9"
                            strokeWidth="2"
                            strokeLinecap="round"
                          />
                          {/* High Forecast Line (red/coral) */}
                          <path
                            d="M 0 45 L 10 38 L 20 40 L 30 32 L 40 30 L 50 35 L 60 22 L 70 24 L 80 20 L 90 15 L 100 10"
                            fill="none"
                            stroke="#f43f5e"
                            strokeWidth="2"
                            strokeLinecap="round"
                          />
                          {/* Closed Won (green) */}
                          <path
                            d="M 0 95 L 10 95 L 20 92 L 30 88 L 40 85 L 50 85 L 60 80 L 70 78 L 80 75 L 90 70 L 100 65"
                            fill="none"
                            stroke="#10b981"
                            strokeWidth="3"
                            strokeLinecap="round"
                          />
                        </svg>
                      </div>

                      {/* X Axis dates labels */}
                      <div className="flex justify-between text-[8px] text-slate-400 font-black px-1 mt-1">
                        {["1/1", "1/13", "1/27", "2/10", "2/24", "3/10", "3/24"].map((date) => (
                          <span key={date}>{date}</span>
                        ))}
                      </div>

                      {/* Legend */}
                      <div className="flex justify-center gap-4 text-[9px] font-bold text-slate-500 mt-2">
                        <span className="flex items-center gap-1.5">
                          <span className="h-1.5 w-3 bg-sky-500 rounded" /> This Quarter Commit
                        </span>
                        <span className="flex items-center gap-1.5">
                          <span className="h-1.5 w-3 bg-rose-500 rounded" /> This Quarter High
                          Forecast
                        </span>
                        <span className="flex items-center gap-1.5">
                          <span className="h-1.5 w-3 bg-emerald-600 rounded" /> Closed Won
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* West Division Mary Bell and Sales Team Table */}
                <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                  <div className="px-5 py-4 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
                    <span className="text-xs font-black text-slate-800 uppercase tracking-wider">
                      Users — 6 Total
                    </span>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-slate-50/30 border-b border-slate-100 font-bold text-slate-400">
                          <th className="p-3.5">User & Title</th>
                          <th className="p-3.5 text-right">Goal</th>
                          <th className="p-3.5 text-right">Closed Won</th>
                          <th className="p-3.5 text-right">AI Forecast</th>
                          <th className="p-3.5 text-right">This Quarter Commit</th>
                          <th className="p-3.5 text-right">This Quarter High Forecast</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-150 font-semibold text-slate-700">
                        {/* Expanded Mary Bell Row */}
                        <tr
                          className="hover:bg-slate-50 cursor-pointer bg-slate-50/50"
                          onClick={() => setIsMaryBellExpanded(!isMaryBellExpanded)}
                        >
                          <td className="p-3.5 flex items-center gap-2">
                            <ChevronDown
                              className={`h-4.5 w-4.5 text-slate-400 transition-transform ${isMaryBellExpanded ? "" : "-rotate-90"}`}
                            />
                            <div className="text-left">
                              <span className="font-extrabold text-slate-850">Mary Bell</span>
                              <span className="text-[10px] text-slate-400 block font-semibold">
                                West RVP
                              </span>
                            </div>
                          </td>
                          <td className="p-3.5 text-right font-black text-slate-800">
                            $900,000 USD
                          </td>
                          <td className="p-3.5 text-right text-emerald-600 font-black">
                            $255,000 USD
                          </td>
                          <td className="p-3.5 text-right text-indigo-700 font-black">
                            $1,623,749 USD
                          </td>
                          <td className="p-3.5 text-right text-sky-600 font-black">
                            <div className="text-[9px] text-slate-400 font-medium leading-none mb-0.5">
                              Team: $1.20M USD
                            </div>
                            <span>$1,200,000 USD</span>
                          </td>
                          <td className="p-3.5 text-right text-rose-600 font-black">
                            <div className="text-[9px] text-slate-400 font-medium leading-none mb-0.5">
                              Team: $1.65M USD
                            </div>
                            <span>$1,600,000 USD</span>
                          </td>
                        </tr>

                        {/* Child Sales Executive rows */}
                        {isMaryBellExpanded &&
                          [
                            {
                              name: "Alex Anderson",
                              title: "West Sales Executive",
                              goal: "$180,000 USD",
                              won: "$0 USD",
                              ai: "$274,500 USD",
                              commit: "$200,000 USD",
                              high: "$250,000 USD",
                            },
                            {
                              name: "Heather Duncan",
                              title: "West Sales Executive",
                              goal: "$180,000 USD",
                              won: "$75,000 USD",
                              ai: "$322,500 USD",
                              commit: "$200,000 USD",
                              high: "$300,005 USD",
                            },
                            {
                              name: "Jack Newman",
                              title: "West Sales Executive",
                              goal: "$180,000 USD",
                              won: "$90,000 USD",
                              ai: "$228,000 USD",
                              commit: "$215,000 USD",
                              high: "$250,000 USD",
                            },
                            {
                              name: "Kyle Slater",
                              title: "West Sales Executive",
                              goal: "$180,000 USD",
                              won: "$90,000 USD",
                              ai: "$421,400 USD",
                              commit: "$195,000 USD",
                              high: "$310,000 USD",
                            },
                          ].map((user) => (
                            <tr key={user.name} className="hover:bg-slate-50 bg-white">
                              <td className="p-3.5 pl-10 text-left">
                                <span className="font-extrabold text-slate-805 block">
                                  {user.name}
                                </span>
                                <span className="text-[9px] text-slate-400 font-semibold block">
                                  {user.title}
                                </span>
                              </td>
                              <td className="p-3.5 text-right text-slate-500">{user.goal}</td>
                              <td className="p-3.5 text-right text-emerald-600 font-semibold">
                                {user.won}
                              </td>
                              <td className="p-3.5 text-right text-slate-855 font-bold">
                                {user.ai}
                              </td>
                              <td className="p-3.5 text-right text-slate-600">{user.commit}</td>
                              <td className="p-3.5 text-right text-slate-600">{user.high}</td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex-1 overflow-auto bg-background p-6 text-center text-slate-500 font-bold">
                Analytics Report View (Integration Active)
              </div>
            )}
          </>
        )}
      </div>

      <ResolveDrawer deal={openDeal} onClose={() => setOpenDealId(null)} onAccept={handleAccept} />

      {detailDeal && (
        <DealDetailView
          deal={detailDeal}
          allDeals={deals}
          onClose={() => setDetailDealId(null)}
          onTryAdvanceStage={tryAdvanceStage}
        />
      )}

      <StageGateModal
        open={stageGate !== null}
        onOpenChange={(open) => !open && setStageGate(null)}
        currentStage={stageGateDeal?.stage ?? "Qualifying"}
        targetStage={stageGate?.targetStage ?? "Proposal Sent"}
        onApprove={(contactName) => {
          if (stageGate) {
            advanceStage(stageGate.dealId, stageGate.targetStage);
            toast.success(`Primary Decision Maker set to ${contactName}`, {
              description: `Stage advanced to ${stageGate.targetStage}.`,
            });
          }
          setStageGate(null);
        }}
      />

      {/* Data Health Modal for Review All */}
      <Dialog open={isReviewAllModalOpen} onOpenChange={setIsReviewAllModalOpen}>
        <DialogContent className="max-w-[95vw] sm:max-w-6xl gap-4 border border-slate-200 bg-white p-5 sm:p-6 shadow-2xl rounded-2xl dark:border-slate-800 dark:bg-slate-900 text-slate-900 text-left max-h-[90vh] overflow-y-auto">
          <DataQualityCenter showOnlyDataHealth={true} />
        </DialogContent>
      </Dialog>

      <CommandCenter
        open={commandOpen}
        onOpenChange={setCommandOpen}
        deals={deals}
        onAcceptIssue={handleAccept}
      />

      {/* Carousel Modal for reviewing all issues */}
      <Dialog open={carouselOpen} onOpenChange={setCarouselOpen}>
        <DialogContent className="max-w-2xl gap-4 border border-slate-200 bg-white p-6 shadow-2xl rounded-2xl dark:border-slate-800 dark:bg-slate-900 text-slate-900 text-left">
          <DialogHeader>
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 bg-slate-100 px-2 py-0.5 rounded dark:bg-slate-800 dark:text-slate-300">
                Data Issue Review • Opportunity {carouselIndex + 1} of {dealsWithIssues.length}
              </span>
              <span className="text-xs font-semibold text-rose-600 bg-rose-50 px-2 py-0.5 rounded-full dark:bg-rose-950/30 dark:text-rose-400">
                {dealsWithIssues[carouselIndex]?.issues.length} Issues Found
              </span>
            </div>
            <DialogTitle className="text-xl font-black text-slate-900 dark:text-white mt-2">
              Reviewing: {dealsWithIssues[carouselIndex]?.name}
            </DialogTitle>
          </DialogHeader>

          {dealsWithIssues[carouselIndex] && (
            <div className="space-y-4 py-2">
              <div className="rounded-xl border border-slate-150 bg-slate-50/50 p-4 space-y-3 dark:border-slate-800 dark:bg-slate-950/20">
                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Active Suggestions</p>
                <div className="space-y-2 max-h-[220px] overflow-y-auto">
                  {dealsWithIssues[carouselIndex].issues.map((issue) => (
                    <div key={issue.id} className="flex flex-col gap-2 p-3 bg-white border border-slate-250 rounded-xl shadow-xs dark:bg-slate-900 dark:border-slate-800">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1">
                          <Sparkles className="h-3.5 w-3.5 text-indigo-600 shrink-0" />
                          {issue.title}
                        </span>
                        <span className="text-[10px] font-medium text-slate-400">
                          {issue.category}
                        </span>
                      </div>
                      <p className="text-xs text-slate-650 dark:text-slate-455">{issue.description}</p>
                      
                      <div className="flex items-center gap-2 mt-1 justify-between">
                        <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full dark:bg-emerald-950/20 dark:text-emerald-400">
                          92% Confidence
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => {
                              handleAccept(dealsWithIssues[carouselIndex].id, issue, issue.value);
                            }}
                            className="bg-indigo-650 hover:bg-indigo-755 text-white text-[10px] font-bold px-3 py-1.5 rounded-lg shadow-sm transition active:scale-[0.97] cursor-pointer"
                          >
                            Approve Update
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Navigation Controls */}
              <div className="flex items-center justify-between pt-2">
                <button
                  onClick={() => setCarouselIndex((prev) => Math.max(0, prev - 1))}
                  disabled={carouselIndex === 0}
                  className="flex items-center gap-1 text-xs font-bold text-slate-600 hover:text-slate-850 disabled:opacity-40 disabled:pointer-events-none transition cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" /> Previous
                </button>

                <div className="flex gap-1.5">
                  {dealsWithIssues.map((_, idx) => (
                    <button
                      key={idx}
                      onClick={() => setCarouselIndex(idx)}
                      className={`h-2 w-2 rounded-full transition-all ${
                        carouselIndex === idx ? "bg-indigo-600 w-4" : "bg-slate-200 hover:bg-slate-350"
                      }`}
                    />
                  ))}
                </div>

                <button
                  onClick={() => setCarouselIndex((prev) => Math.min(dealsWithIssues.length - 1, prev + 1))}
                  disabled={carouselIndex === dealsWithIssues.length - 1}
                  className="flex items-center gap-1 text-xs font-bold text-indigo-600 hover:text-indigo-850 disabled:opacity-40 disabled:pointer-events-none transition cursor-pointer"
                >
                  Next <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* CRITICAL ISSUES RESOLUTION SIDEBAR ("FIX NOW") */}
      {isFixNowSidebarOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden text-slate-800">
          <div
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity animate-fade-in"
            onClick={() => setIsFixNowSidebarOpen(false)}
          />

          <div className="absolute inset-y-0 right-0 pl-10 max-w-full flex">
            <div className="w-screen max-w-md bg-slate-50 shadow-2xl border-l border-slate-200 flex flex-col justify-between animate-slide-left">
              {/* Header */}
              <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-white">
                <div className="space-y-0.5 text-left">
                  <span className="text-[9px] font-black uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-150">
                    AI Copilot Mode
                  </span>
                  <h2 className="text-sm font-bold text-slate-800 flex items-center gap-1.5 mt-1">
                    <span>Forecast Risk Assistant</span>
                  </h2>
                </div>
                <button
                  onClick={() => {
                    setIsFixNowSidebarOpen(false);
                    setCopilotStep(1);
                  }}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition"
                >
                  <X className="h-4.5 w-4.5" />
                </button>
              </div>

              {/* Chat View / Issue List */}
              <div className="flex-1 overflow-y-auto p-5 space-y-4">
                {/* Step 1: Greeting & Initial Query */}
                {copilotStep >= 1 && (
                  <div className="space-y-3.5">
                    {/* Agent Bubble */}
                    <div className="flex gap-2.5 items-start text-left">
                      <span className="text-lg bg-indigo-100 p-2 rounded-xl shrink-0">🤖</span>
                      <div className="bg-white border border-slate-200 rounded-2xl rounded-tl-none p-3.5 shadow-2xs max-w-[85%] text-xs font-semibold text-slate-750 leading-relaxed">
                        Hello Kevin 👋 I've finished analyzing the CRM data behind this forecast.
                        <br /><br />
                        Forecast Confidence: <span className="text-indigo-650 font-black">83%</span>. I found <span className="text-rose-600 font-black">3 critical data quality issues</span> that could potentially impact <span className="font-extrabold text-slate-850">$0.8M</span> of forecasted revenue. Would you like me to explain what's driving these issues?
                      </div>
                    </div>

                    {/* Step 1 User Option Buttons */}
                    {copilotStep === 1 && (
                      <div className="flex gap-2 justify-end pl-10">
                        <button
                          onClick={() => setCopilotStep(2)}
                          className="bg-indigo-600 hover:bg-indigo-750 text-white font-bold text-xs px-3.5 py-2 rounded-xl shadow-sm transition active:scale-[0.97] cursor-pointer"
                        >
                          Yes, explain issues
                        </button>
                        <button
                          onClick={() => setCopilotStep(4)}
                          className="bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 font-bold text-xs px-3.5 py-2 rounded-xl shadow-2xs transition active:scale-[0.97] cursor-pointer"
                        >
                          Fix issues
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* Step 2: Show Breakdown Explanation */}
                {copilotStep >= 2 && (
                  <div className="space-y-3.5">
                    {/* User Message */}
                    <div className="flex justify-end pr-1 text-left">
                      <div className="bg-indigo-605 text-white rounded-2xl rounded-tr-none p-3 shadow-2xs max-w-[80%] text-xs font-extrabold">
                        Yes, explain issues
                      </div>
                    </div>

                    {/* Agent Bubble */}
                    <div className="flex gap-2.5 items-start text-left">
                      <span className="text-lg bg-indigo-100 p-2 rounded-xl shrink-0">🤖</span>
                      <div className="bg-white border border-slate-200 rounded-2xl rounded-tl-none p-3.5 shadow-2xs max-w-[85%] text-xs font-semibold text-slate-750 leading-relaxed">
                        Here's what I found:
                        <ul className="mt-2 space-y-1.5 list-disc pl-4 font-bold text-slate-800">
                          <li>80% of the impacted revenue comes from Enterprise Expansion opportunities.</li>
                          <li>2 of the 3 affected opportunities belong to the West Enterprise team.</li>
                          <li>The most common issue is Incorrect Close Date in all 2 of the deals.</li>
                        </ul>
                      </div>
                    </div>

                    {/* Step 2 User Option Buttons */}
                    {copilotStep === 2 && (
                      <div className="flex justify-end pl-10">
                        <button
                          onClick={() => setCopilotStep(3)}
                          className="bg-indigo-600 hover:bg-indigo-750 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-sm transition active:scale-[0.97] cursor-pointer"
                        >
                          Show Impacted Opportunities
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* Step 3: Breakdown Priority List */}
                {copilotStep >= 3 && (
                  <div className="space-y-3.5">
                    {/* User Message */}
                    {copilotStep > 3 && (
                      <div className="flex justify-end pr-1 text-left">
                        <div className="bg-indigo-605 text-white rounded-2xl rounded-tr-none p-3 shadow-2xs max-w-[80%] text-xs font-extrabold">
                          Show Impacted Opportunities
                        </div>
                      </div>
                    )}

                    {/* Agent Bubble */}
                    {copilotStep >= 3 && (
                      <div className="flex gap-2.5 items-start text-left">
                        <span className="text-lg bg-indigo-100 p-2 rounded-xl shrink-0">🤖</span>
                        <div className="bg-white border border-slate-200 rounded-2xl rounded-tl-none p-3.5 shadow-2xs max-w-[85%] text-xs font-semibold text-slate-750 leading-relaxed space-y-3">
                          <p>I've prioritized the affected opportunities by forecast impact.</p>
                          
                          <p className="font-bold text-slate-900 border-b border-slate-100 pb-1.5">Here's the breakdown:</p>
                          
                          <div className="space-y-2.5 pt-0.5">
                            <div className="flex items-start gap-2">
                              <span className="text-xs mt-0.5">🔴</span>
                              <div>
                                <span className="font-extrabold text-slate-800 block text-xs">Acme Corp</span>
                                <span className="text-[10px] text-slate-400 block font-bold">Incorrect Close Date</span>
                                <span className="text-[10px] text-rose-600 block font-black">Forecast Impact: $420K</span>
                              </div>
                            </div>
                            
                            <div className="flex items-start gap-2">
                              <span className="text-xs mt-0.5">🔴</span>
                              <div>
                                <span className="font-extrabold text-slate-800 block text-xs">Stripe</span>
                                <span className="text-[10px] text-slate-400 block font-bold">Missing Next Step</span>
                                <span className="text-[10px] text-rose-600 block font-black">Forecast Impact: $260K</span>
                              </div>
                            </div>
                            
                            <div className="flex items-start gap-2">
                              <span className="text-xs mt-0.5">🟠</span>
                              <div>
                                <span className="font-extrabold text-slate-800 block text-xs">Adobe</span>
                                <span className="text-[10px] text-slate-400 block font-bold">Missing Economic Buyer</span>
                                <span className="text-[10px] text-amber-600 block font-black">Forecast Impact: $120K</span>
                              </div>
                            </div>
                          </div>
                          
                          <p className="font-bold text-slate-800 pt-1.5 border-t border-slate-100">Would you like to review and fix these?</p>
                        </div>
                      </div>
                    )}

                    {/* Step 3 User Option Buttons */}
                    {copilotStep === 3 && (
                      <div className="flex justify-end pl-10">
                        <button
                          onClick={() => setCopilotStep(4)}
                          className="bg-indigo-600 hover:bg-indigo-750 text-white font-bold text-xs px-5 py-2.5 rounded-xl shadow-sm transition active:scale-[0.97] cursor-pointer"
                        >
                          Yes
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* Step 4: Existing message card layout */}
                {copilotStep === 4 && (
                  <div className="space-y-4 text-left">
                    {/* User Confirmation Bubble */}
                    <div className="flex justify-end pr-1">
                      <div className="bg-indigo-605 text-white rounded-2xl rounded-tr-none p-3 shadow-2xs max-w-[80%] text-xs font-extrabold">
                        Yes
                      </div>
                    </div>

                    <div className="rounded-lg bg-indigo-50 border border-indigo-200 p-3.5 mb-2">
                      <p className="text-xs font-semibold text-indigo-950 flex items-center gap-1.5">
                        <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
                        <span>Showing list of active data suggestions:</span>
                      </p>
                    </div>

                    {/* Bulk Action Subhead */}
                    <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                      <span className="font-bold text-slate-500 text-xs">Bulk Operations</span>
                      <button
                        onClick={() => {
                          const allAes = ["Alex Anderson", "Heather Duncan", "Jack Newman"];
                          const unnudged = allAes.filter((ae) => !nudgedAes.includes(ae));
                          if (unnudged.length === 0) {
                            toast.info("All selected AEs are already nudged.");
                            return;
                          }
                          setNudgedAes((prev) => [...prev, ...unnudged]);
                          toast.success(`Sent Slack bulk nudges to: ${unnudged.join(", ")}!`);
                        }}
                        className="rounded bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[10px] px-3 py-1 shadow-sm transition cursor-pointer"
                      >
                        Bulk Nudge (Slack)
                      </button>
                    </div>

                    {/* 1. Incorrect Close Date (Critical) */}
                    <div className="rounded-xl border border-rose-200 bg-rose-50/10 p-4 space-y-3 text-left">
                      <div className="flex justify-between items-start">
                        <div className="flex items-center gap-2">
                          <div className="w-3.5 h-3.5 shrink-0" />
                          <span className="text-[9px] bg-red-100 text-red-700 font-extrabold px-1.5 py-0.5 rounded uppercase tracking-wider border border-red-200">
                            🚨 Critical Priority
                          </span>
                        </div>
                        <span className="text-[10px] font-bold text-slate-400">Mary Bell Team</span>
                      </div>

                      <div className="space-y-1 text-xs">
                        <span className="text-[10px] font-black text-slate-400 uppercase block tracking-tight">
                          Deal Name
                        </span>
                        <span className="font-extrabold text-slate-800 block text-sm">
                          Acme Corp — Expansion Opportunity
                        </span>

                        {/* Source & Confidence */}
                        <div className="flex gap-2 pt-1">
                          <span className="text-[9px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-250 px-1.5 py-0.5 rounded">
                            94% Confidence
                          </span>
                          <span className="text-[9px] font-extrabold bg-slate-100 text-slate-600 border border-slate-200 px-1.5 py-0.5 rounded">
                            Source: Chorus Transcript
                          </span>
                        </div>

                        {/* Editable field grid */}
                        <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-100 mt-2">
                          <div>
                            <span className="text-[9px] font-black text-slate-400 uppercase block mb-1">
                              CRM Value
                            </span>
                            <span className="text-slate-500 font-bold block line-through bg-slate-100 p-2 rounded text-center">
                              July 30, 2026
                            </span>
                          </div>
                          <div>
                            <span className="text-[9px] font-black text-indigo-500 uppercase block mb-1">
                              AI Suggested Value (Edit)
                            </span>
                            <input
                              type="text"
                              value={editableCloseDate}
                              onChange={(e) => setEditableCloseDate(e.target.value)}
                              className="w-full text-center text-xs font-bold text-emerald-700 border border-emerald-300 bg-emerald-50/20 p-2 rounded focus:ring-1 focus:ring-emerald-500 outline-none"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Evidence quote */}
                      <div className="bg-white p-2.5 rounded border border-slate-200 text-[10px] italic text-slate-650 leading-normal font-semibold">
                        "We plan to finalize this evaluation by mid-September, likely pushing our
                        contract signing to September 15th." (Scraped from Chorus Gong transcript)
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-2 pt-1.5">
                        {incorrectCloseDateStatus === "pending" ? (
                          <>
                            <button
                              onClick={() => {
                                setIncorrectCloseDateStatus("approved");
                                toast.success(
                                  `Close date updated to ${editableCloseDate} successfully!`,
                                );
                              }}
                              className="flex-1 rounded bg-slate-900 hover:bg-slate-855 text-white font-bold text-[10px] py-1.5 shadow transition cursor-pointer"
                            >
                              Save & Approve Fix
                            </button>
                            <button
                              onClick={() => {
                                setIncorrectCloseDateStatus("rejected");
                                toast.error("AI suggested close date inference rejected.");
                              }}
                              className="rounded border border-slate-200 bg-white hover:bg-slate-50 font-bold text-[10px] px-3 py-1.5 text-slate-600 transition cursor-pointer"
                            >
                              Reject
                            </button>
                          </>
                        ) : incorrectCloseDateStatus === "approved" ? (
                          <span className="text-[10px] bg-emerald-50 text-emerald-700 font-black border border-emerald-200 px-2 py-1.5 rounded w-full text-center block">
                            ✅ Suggestion Approved & Synced ({editableCloseDate})
                          </span>
                        ) : (
                          <span className="text-[10px] bg-slate-100 text-slate-500 font-black border border-slate-200 px-2 py-1.5 rounded w-full text-center block">
                            ❌ Inference Rejected (Kept July 30)
                          </span>
                        )}
                      </div>
                    </div>

                    {/* 2. Missing Close Date (Critical) */}
                    <div className="rounded-xl border border-rose-200 bg-rose-50/10 p-4 space-y-3 text-left">
                      <div className="flex justify-between items-start">
                        <div className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={selectedNudgeIssues.includes("issue-2")}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setSelectedNudgeIssues((prev) => [...prev, "issue-2"]);
                              } else {
                                setSelectedNudgeIssues((prev) => prev.filter((i) => i !== "issue-2"));
                              }
                            }}
                            className="rounded border-rose-300 text-rose-600 focus:ring-rose-500 h-3.5 w-3.5 cursor-pointer"
                          />
                          <span className="text-[9px] bg-red-100 text-red-700 font-extrabold px-1.5 py-0.5 rounded uppercase tracking-wider border border-red-200">
                            🚨 Critical Priority
                          </span>
                        </div>
                        <span className="text-[10px] font-bold text-slate-400 font-black">
                          AE: Alex Anderson
                        </span>
                      </div>

                      <div className="text-xs space-y-1">
                        <span className="text-[9px] font-black text-slate-400 uppercase block">
                          Deal Name
                        </span>
                        <span className="font-extrabold text-slate-800 block">
                          Globex Deal Opportunity
                        </span>

                        <div className="flex gap-2 pt-1">
                          <span className="text-[9px] font-extrabold bg-slate-100 text-slate-600 border border-slate-200 px-1.5 py-0.5 rounded">
                            Missing Close Date field
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-550 leading-relaxed font-semibold pt-1">
                          This opportunity has progressed to the Proposal stage but is missing a close
                          date commitment.
                        </p>
                      </div>

                      <div className="pt-1.5 flex justify-end">
                        {nudgedAes.includes("Alex Anderson") ? (
                          <span className="text-[10px] bg-slate-100 text-slate-500 border border-slate-200 px-2.5 py-1 rounded font-black w-full text-center">
                            Slack Nudged! ✅
                          </span>
                        ) : (
                          <button
                            onClick={() => {
                              setNudgedAes((prev) => [...prev, "Alex Anderson"]);
                              toast.success("Slack notification sent to Alex Anderson!");
                            }}
                            className="rounded bg-slate-900 hover:bg-slate-855 text-white font-bold text-[10px] px-3.5 py-1.5 shadow-sm transition cursor-pointer"
                          >
                            Nudge AE (Slack)
                          </button>
                        )}
                      </div>
                    </div>

                    {/* 3. Next Step Missing (Medium) */}
                    <div className="rounded-xl border border-slate-200 bg-slate-50/30 p-4 space-y-3 text-left">
                      <div className="flex justify-between items-start">
                        <div className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={selectedNudgeIssues.includes("issue-3")}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setSelectedNudgeIssues((prev) => [...prev, "issue-3"]);
                              } else {
                                setSelectedNudgeIssues((prev) => prev.filter((i) => i !== "issue-3"));
                              }
                            }}
                            className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 h-3.5 w-3.5 cursor-pointer"
                          />
                          <span className="text-[9px] bg-amber-100 text-amber-700 font-extrabold px-1.5 py-0.5 rounded uppercase tracking-wider border border-amber-200">
                            🟠 Medium Priority
                          </span>
                        </div>
                        <span className="text-[10px] font-bold text-slate-400 font-black">
                          AE: Heather Duncan
                        </span>
                      </div>

                      <div className="text-xs space-y-1">
                        <span className="text-[9px] font-black text-slate-400 uppercase block">
                          Deal Name
                        </span>
                        <span className="font-extrabold text-slate-800 block">
                          Umbrella Corp Deal Expansion
                        </span>

                        <div className="flex gap-2 pt-1">
                          <span className="text-[9px] font-extrabold bg-slate-100 text-slate-600 border border-slate-200 px-1.5 py-0.5 rounded">
                            Next Step Field is Empty
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-550 leading-relaxed font-semibold pt-1">
                          Umbrella Corp deal is moving through Negotiation without a clear next action
                          step.
                        </p>
                      </div>

                      <div className="pt-1.5 flex justify-end">
                        {nudgedAes.includes("Heather Duncan") ? (
                          <span className="text-[10px] bg-slate-100 text-slate-500 border border-slate-200 px-2.5 py-1 rounded font-black w-full text-center">
                            Slack Nudged! ✅
                          </span>
                        ) : (
                          <button
                            onClick={() => {
                              setNudgedAes((prev) => [...prev, "Heather Duncan"]);
                              toast.success("Slack notification sent to Heather Duncan!");
                            }}
                            className="rounded bg-slate-900 hover:bg-slate-855 text-white font-bold text-[10px] px-3.5 py-1.5 shadow-sm transition cursor-pointer"
                          >
                            Nudge AE (Slack)
                          </button>
                        )}
                      </div>
                    </div>

                    {/* 4. Next Step Missing (Medium) */}
                    <div className="rounded-xl border border-slate-200 bg-slate-50/30 p-4 space-y-3 text-left">
                      <div className="flex justify-between items-start">
                        <div className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={selectedNudgeIssues.includes("issue-4")}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setSelectedNudgeIssues((prev) => [...prev, "issue-4"]);
                              } else {
                                setSelectedNudgeIssues((prev) => prev.filter((i) => i !== "issue-4"));
                              }
                            }}
                            className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 h-3.5 w-3.5 cursor-pointer"
                          />
                          <span className="text-[9px] bg-amber-100 text-amber-700 font-extrabold px-1.5 py-0.5 rounded uppercase tracking-wider border border-amber-200">
                            🟠 Medium Priority
                          </span>
                        </div>
                        <span className="text-[10px] font-bold text-slate-400 font-black">
                          AE: Jack Newman
                        </span>
                      </div>

                      <div className="text-xs space-y-1">
                        <span className="text-[9px] font-black text-slate-400 uppercase block">
                          Deal Name
                        </span>
                        <span className="font-extrabold text-slate-800 block">
                          Initech Opportunity Expansion
                        </span>

                        <div className="flex gap-2 pt-1">
                          <span className="text-[9px] font-extrabold bg-slate-100 text-slate-600 border border-slate-200 px-1.5 py-0.5 rounded">
                            Next Step Field is Empty
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-550 leading-relaxed font-semibold pt-1">
                          Initech opportunity is stagnant in Negotiation without Next Step commitments.
                        </p>
                      </div>

                      <div className="pt-1.5 flex justify-end">
                        {nudgedAes.includes("Jack Newman") ? (
                          <span className="text-[10px] bg-slate-100 text-slate-500 border border-slate-200 px-2.5 py-1 rounded font-black w-full text-center">
                            Slack Nudged! ✅
                          </span>
                        ) : (
                          <button
                            onClick={() => {
                              setNudgedAes((prev) => [...prev, "Jack Newman"]);
                              toast.success("Slack notification sent to Jack Newman!");
                            }}
                            className="rounded bg-slate-900 hover:bg-slate-855 text-white font-bold text-[10px] px-3.5 py-1.5 shadow-sm transition cursor-pointer"
                          >
                            Nudge AE (Slack)
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="px-5 py-4 border-t border-slate-100 bg-slate-50/50 flex items-center justify-between">
                <button
                  onClick={() => {
                    setIsFixNowSidebarOpen(false);
                    setCopilotStep(1);
                  }}
                  className="w-full rounded border border-slate-200 bg-white hover:bg-slate-50 font-bold text-xs py-2.5 text-slate-700 transition shadow-sm cursor-pointer"
                >
                  Done Reviewing
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
