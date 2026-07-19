import { useState } from "react";
import { X, RefreshCw, CheckCircle2 } from "lucide-react";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { ActionCard } from "@/components/pipeline/ActionCard";
import type { Deal, Issue } from "@/lib/pipeline-data";

type Props = {
  deal: Deal | null;
  onClose: () => void;
  onAccept: (dealId: string, issue: Issue, newValue: string) => void;
};

export function ResolveDrawer({ deal, onClose, onAccept }: Props) {
  const [syncing, setSyncing] = useState(false);

  const handleSync = () => {
    setSyncing(true);
    setTimeout(() => setSyncing(false), 1000);
  };

  return (
    <Sheet open={!!deal} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="right" className="flex w-full flex-col gap-0 p-0 sm:max-w-[520px]">
        {deal && (
          <>
            {/* Header */}
            <div className="border-b border-border bg-background px-6 pb-4 pt-6">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="mb-1 flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-ai-bg px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-ai">
                      <SparkleDot /> AI Agent
                    </span>
                    <span className="text-xs font-medium text-muted-foreground">
                      Move deal forward
                    </span>
                  </div>
                  <h2 className="truncate text-lg font-bold text-foreground">{deal.name}</h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    What you need to update to move this deal forward.
                  </p>
                </div>
                <button
                  onClick={onClose}
                  className="grid h-8 w-8 shrink-0 place-items-center rounded-md text-muted-foreground hover:bg-muted"
                  aria-label="Close"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="mt-4 flex items-center gap-2 text-xs">
                <span className="rounded-md bg-muted px-2 py-1 font-medium text-muted-foreground">
                  {deal.stage} · {deal.stageDays} days
                </span>
                <span className="rounded-md bg-muted px-2 py-1 font-medium text-muted-foreground">
                  Score {deal.score}
                </span>
                <span className="ml-auto font-semibold text-foreground">
                  {deal.issues.length} open
                </span>
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto bg-muted/30 px-6 py-5">
              {deal.issues.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center py-16 text-center">
                  <div className="mb-3 grid h-14 w-14 place-items-center rounded-full bg-primary/10">
                    <CheckCircle2 className="h-7 w-7 text-primary" />
                  </div>
                  <div className="text-base font-semibold text-foreground">All caught up</div>
                  <div className="mt-1 max-w-[280px] text-sm text-muted-foreground">
                    No CRM updates blocking this deal. The AI agent is watching for new signals.
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  {deal.issues.map((issue) => (
                    <ActionCard
                      key={issue.id}
                      issue={issue}
                      onAccept={(newValue) => onAccept(deal.id, issue, newValue)}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between border-t border-border bg-background px-6 py-3 text-xs text-muted-foreground">
              <span>
                Salesforce checked 12 mins ago · Salesloft flags may clear after field sync
              </span>
              <button
                onClick={handleSync}
                className="flex items-center gap-1.5 rounded-md px-2 py-1 hover:bg-muted hover:text-foreground"
                aria-label="Force sync"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${syncing ? "animate-spin" : ""}`} />
                Check Salesforce
              </button>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}

function SparkleDot() {
  return (
    <svg className="h-2.5 w-2.5" viewBox="0 0 12 12" fill="currentColor" aria-hidden>
      <path d="M6 0l1.4 3.6L11 5 7.4 6.4 6 10 4.6 6.4 1 5l3.6-1.4L6 0z" />
    </svg>
  );
}
