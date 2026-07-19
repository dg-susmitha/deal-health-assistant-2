import { useState, useMemo } from "react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import {
  Sparkles,
  Check,
  RotateCcw,
  Pencil,
  X,
  ExternalLink,
  Calendar,
  DollarSign,
  User,
  Target,
  ArrowRight,
  RefreshCw,
} from "lucide-react";
import { toast } from "sonner";
import type { Deal, Issue, IssueField } from "@/lib/pipeline-data";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  deals: Deal[];
  onAcceptIssue: (dealId: string, issue: Issue, value: string) => void;
};

const GROUP_META: Record<
  IssueField,
  { label: string; helper: string; Icon: typeof Calendar; tone: "warning" | "neutral" }
> = {
  close_date: {
    label: "Forecast-risk close dates",
    helper: "Confirm timing before forecast review.",
    Icon: Calendar,
    tone: "warning",
  },
  economic_buyer: {
    label: "Buyer updates needed",
    helper: "Required for later-stage deal progression.",
    Icon: User,
    tone: "neutral",
  },
  amount: {
    label: "Revenue-impact amount changes",
    helper: "High-impact fields ask for explicit approval.",
    Icon: DollarSign,
    tone: "warning",
  },
  next_step: {
    label: "Next steps to refresh",
    helper: "Keep the deal path clear before the next touch.",
    Icon: ArrowRight,
    tone: "neutral",
  },
  decision_criteria: {
    label: "Decision criteria to capture",
    helper: "Required context for late-stage qualification.",
    Icon: Target,
    tone: "neutral",
  },
};

const FIELD_LABEL: Record<IssueField, string> = {
  close_date: "Close Date",
  economic_buyer: "Economic Buyer",
  amount: "Amount",
  next_step: "Next Step",
  decision_criteria: "Decision Criteria",
};

export function CommandCenter({ open, onOpenChange, deals, onAcceptIssue }: Props) {
  const [activeTab, setActiveTab] = useState<"approval" | "updated">("approval");

  const totalQueueCount = 5;
  const currentStep = 1;

  const handleApplyCloseDate = () => {
    const acmeDeal = deals.find((d) => d.id === "d-acme");
    const issue = acmeDeal?.issues.find((i) => i.field === "close_date");
    if (acmeDeal && issue) {
      onAcceptIssue(acmeDeal.id, issue, "August 15");
    }
    toast.success("Opportunity updated.", {
      description: "Forecast readiness improved.",
    });
  };

  const handleApplyNextStep = () => {
    const acmeDeal = deals.find((d) => d.id === "d-acme");
    const issue = acmeDeal?.issues.find((i) => i.field === "next_step");
    if (acmeDeal && issue) {
      onAcceptIssue(acmeDeal.id, issue, "Today – Customer Discovery Meeting");
    }
    toast.success("Opportunity next step updated.");
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-xl overflow-y-auto p-0">
        <SheetHeader className="sticky top-0 z-10 border-b border-border bg-background px-6 py-4">
          <div className="flex items-start justify-between">
            <div className="flex items-start gap-3">
              <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-indigo-100">
                <Sparkles className="h-5 w-5 text-indigo-600" />
              </div>
              <div className="flex-1">
                <SheetTitle className="text-base font-bold text-slate-900 dark:text-white">
                  Opportunity Review Queue
                </SheetTitle>
                <SheetDescription className="text-xs font-semibold text-slate-500 mt-0.5">
                  Opportunity {currentStep} of {totalQueueCount} · Acme Corp
                </SheetDescription>
              </div>
            </div>
          </div>
        </SheetHeader>

        <div className="p-6 space-y-6">
          {/* Tab Switcher */}
          <div className="grid grid-cols-2 rounded-lg border border-border bg-muted/40 p-1 text-xs font-semibold">
            <button
              onClick={() => setActiveTab("approval")}
              className={`rounded-md py-1.5 transition-colors ${
                activeTab === "approval"
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Needs Approval · 2
            </button>
            <button
              onClick={() => setActiveTab("updated")}
              className={`rounded-md py-1.5 transition-colors ${
                activeTab === "updated"
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Auto-updated · 2
            </button>
          </div>

          {activeTab === "approval" && (
            <div className="space-y-6">
              {/* Critical Updates Section - highlighted via border and background color */}
              <div className="rounded-xl border-l-4 border-l-rose-500 border border-slate-200 bg-rose-50/5 p-4 shadow-sm dark:border-slate-800 dark:bg-rose-950/10">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[11px] font-extrabold text-rose-700 dark:text-rose-400 uppercase tracking-wider">
                    Suggested Close Date (Forecast Risk)
                  </span>
                  <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[9px] font-semibold text-rose-700 dark:bg-rose-950/50">
                    95% confidence
                  </span>
                </div>

                <div className="space-y-3.5 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="text-slate-400 line-through font-medium">July 31</span>
                    <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                    <span className="font-bold text-slate-900 dark:text-white">August 15</span>
                  </div>

                  <p className="text-slate-650 leading-relaxed italic border-l-2 border-indigo-500/30 pl-2.5">
                    'We expect legal approval by the second week of August.'
                  </p>

                  <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1.5 border-t border-slate-100/50 dark:border-slate-800/50">
                    <span>Source: Meeting Transcript</span>
                    <a
                      href="#source-acme-transcript"
                      className="inline-flex items-center gap-0.5 text-indigo-600 hover:underline"
                    >
                      View source <ExternalLink className="h-2.5 w-2.5" />
                    </a>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-end gap-2 pt-3 border-t border-slate-150 dark:border-slate-800/80">
                  <button
                    type="button"
                    onClick={() => toast.info("Suggestion rejected")}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Reject
                  </button>
                  <button
                    type="button"
                    onClick={() => toast.info("Opening editor...")}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={handleApplyCloseDate}
                    className="rounded-lg bg-indigo-600 hover:bg-indigo-700 px-4 py-1.5 text-xs font-bold text-white shadow-sm transition-all"
                  >
                    Accept
                  </button>
                </div>
              </div>

              {/* General Updates Section - highlighted via border and background color */}
              <div className="rounded-xl border-l-4 border-l-amber-500 border border-slate-200 bg-amber-50/5 p-4 shadow-sm dark:border-slate-800 dark:bg-amber-950/10">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[11px] font-extrabold text-amber-700 dark:text-amber-400 uppercase tracking-wider">
                    Suggested Next Step
                  </span>
                  <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[9px] font-semibold text-amber-700 dark:bg-amber-950/50">
                    85% confidence
                  </span>
                </div>

                <div className="space-y-3.5 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="text-slate-400 line-through font-medium">
                      Send pricing options
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                    <span className="font-bold text-slate-900 dark:text-white">
                      Today – Customer Discovery Meeting
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1.5 border-t border-slate-100/50 dark:border-slate-800/50">
                    <span>Source: Calendar + Meeting</span>
                    <a
                      href="#source-acme-calendar"
                      className="inline-flex items-center gap-0.5 text-indigo-600 hover:underline"
                    >
                      View source <ExternalLink className="h-2.5 w-2.5" />
                    </a>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-end gap-2 pt-3 border-t border-slate-150 dark:border-slate-800/80">
                  <button
                    type="button"
                    onClick={() => toast.info("Suggestion rejected")}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Reject
                  </button>
                  <button
                    type="button"
                    onClick={handleApplyNextStep}
                    className="rounded-lg bg-indigo-600 hover:bg-indigo-700 px-4 py-1.5 text-xs font-bold text-white shadow-sm transition-all"
                  >
                    Accept
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === "updated" && (
            <div className="space-y-4">
              <div className="mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-450">
                ✅ Automatically updated
              </div>

              {/* Low Risk Auto Updated Item */}
              <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/40 text-xs">
                <div className="flex items-center justify-between font-bold text-slate-400 uppercase tracking-wide text-[10px]">
                  <span>Job Title Update</span>
                  <span className="text-emerald-700">Auto Updated</span>
                </div>
                <div className="mt-3 flex items-center gap-2">
                  <span className="text-slate-400 line-through">Director of Procurement</span>
                  <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                  <span className="font-semibold text-slate-900 dark:text-white">
                    Senior Director of Procurement
                  </span>
                </div>
                <div className="mt-2.5 text-[10px] text-slate-400">
                  Reason: Updated from customer's email signature.
                </div>
              </div>

              {/* Last Activity Auto Updated Item */}
              <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/40 text-xs">
                <div className="flex items-center justify-between font-bold text-slate-400 uppercase tracking-wide text-[10px]">
                  <span>Last Activity Update</span>
                  <div className="flex items-center gap-1.5">
                    <span className="text-emerald-700">Auto Updated</span>
                    <span className="text-slate-350">·</span>
                    <button
                      type="button"
                      onClick={() => toast.info("Update undone")}
                      className="font-bold text-indigo-650 hover:underline"
                    >
                      Undo
                    </button>
                  </div>
                </div>
                <div className="mt-3 font-semibold text-slate-900 dark:text-white">
                  Today – Customer Discovery Meeting
                </div>
                <div className="mt-2.5 text-[10px] text-slate-400">
                  Reason: Auto-detected calendar meeting concluded today.
                </div>
              </div>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
