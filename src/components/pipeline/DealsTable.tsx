import { AlertTriangle, TrendingUp } from "lucide-react";
import { fmtCurrency, fmtDate, type Deal, type Stage } from "@/lib/pipeline-data";
import { StageDropdown } from "@/components/pipeline/StageDropdown";

type Props = {
  deals: Deal[];
  onOpenIssues: (dealId: string) => void;
  onOpenDeal: (dealId: string) => void;
  onTryAdvanceStage?: (dealId: string, targetStage: Stage) => void;
};

export function DealsTable({ deals, onOpenIssues, onOpenDeal, onTryAdvanceStage }: Props) {
  return (
    <div className="overflow-hidden rounded-lg border border-border bg-card shadow-sm">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border bg-muted/40 text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            <th className="px-5 py-3">Deal</th>
            <th className="px-5 py-3">Stage</th>
            <th className="px-5 py-3">Deal Updates</th>
            <th className="px-5 py-3">Score</th>
            <th className="px-5 py-3">Amount</th>
            <th className="px-5 py-3">Close Date</th>
          </tr>
        </thead>
        <tbody>
          {deals.map((d) => {
            const issueCount = d.issues.length;
            return (
              <tr
                key={d.id}
                className="cursor-pointer border-b border-border last:border-0 transition-colors hover:bg-muted/30"
                onClick={() => onOpenDeal(d.id)}
              >
                <td className="px-5 py-4">
                  <div className="font-semibold text-foreground">{d.name}</div>
                  <div className="mt-0.5 text-xs text-muted-foreground">
                    Ally Raymond — {d.name.split(" —")[0]}
                  </div>
                </td>
                <td className="px-5 py-4" onClick={(e) => e.stopPropagation()}>
                  <StageDropdown
                    currentStage={d.stage}
                    stageDays={d.stageDays}
                    onSelect={(target) => onTryAdvanceStage?.(d.id, target)}
                  />
                </td>
                <td className="px-5 py-4" onClick={(e) => e.stopPropagation()}>
                  <IssueBadge
                    count={issueCount}
                    onClick={() => issueCount > 0 && onOpenIssues(d.id)}
                  />
                </td>

                <td className="px-5 py-4">
                  <ScoreCircle score={d.score} />
                </td>
                <td className="px-5 py-4 font-semibold text-foreground">{fmtCurrency(d.amount)}</td>
                <td className="px-5 py-4 text-foreground">{fmtDate(d.closeDate)}</td>
              </tr>
            );
          })}
        </tbody>
        <tfoot>
          <tr className="bg-muted/30 text-sm">
            <td className="px-5 py-3 font-medium text-muted-foreground" colSpan={4}>
              {deals.length} Opportunities · {deals.reduce((n, d) => n + d.issues.length, 0)}{" "}
              AI-suggested updates
            </td>
            <td className="px-5 py-3 font-bold text-foreground">
              {fmtCurrency(deals.reduce((s, d) => s + d.amount, 0))}
            </td>
            <td className="px-5 py-3 text-muted-foreground">
              <TrendingUp className="inline h-3.5 w-3.5" />
            </td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}

function IssueBadge({ count, onClick }: { count: number; onClick: () => void }) {
  if (count === 0) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-250 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400">
        🟢 Clean
      </span>
    );
  }
  return (
    <button
      onClick={onClick}
      className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800 transition-colors hover:bg-amber-100 dark:bg-amber-950/20 dark:text-amber-400"
    >
      🟡 {count} {count === 1 ? "AI Suggestion" : "AI Suggestions"}
    </button>
  );
}

function ScoreCircle({ score }: { score: number }) {
  const tone =
    score >= 80
      ? "border-primary/40 text-primary"
      : score >= 60
        ? "border-warning/50 text-warning-foreground"
        : "border-destructive/40 text-destructive";
  return (
    <span
      className={`grid h-8 w-8 place-items-center rounded-full border-2 bg-background text-xs font-bold ${tone}`}
    >
      {score}
    </span>
  );
}
