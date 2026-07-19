import { useState } from "react";
import { Check, Pencil, ExternalLink, X } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import type { Issue } from "@/lib/pipeline-data";
import { toast } from "sonner";

type Props = {
  issue: Issue;
  onAccept: (newValue: string) => void;
};

export function ActionCard({ issue, onAccept }: Props) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(issue.aiSuggestion);
  const fieldLabel = issue.field.replace(/_/g, " ");

  return (
    <div className="overflow-hidden rounded-lg border border-border bg-card shadow-sm transition-shadow hover:shadow-md">
      {/* Issue context */}
      <div className="px-4 pb-3 pt-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="text-sm font-semibold text-foreground">{issue.title}</div>
            <div className="mt-0.5 text-xs text-muted-foreground">{issue.context}</div>
          </div>
          <span className="shrink-0 rounded-md bg-muted px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
            {fieldLabel}
          </span>
        </div>
        <div className="mt-3 flex items-center gap-2 text-xs">
          <span className="text-muted-foreground">CRM today:</span>
          <span className="font-medium text-foreground line-through decoration-muted-foreground/40">
            {issue.currentValue}
          </span>
        </div>
      </div>

      {/* AI suggestion */}
      <div className="mx-4 mb-3 rounded-md border border-ai/20 bg-ai-bg p-3">
        <div className="mb-1.5 flex items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-ai px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-primary-foreground">
            Suggested update
          </span>
          <Popover>
            <PopoverTrigger asChild>
              <button className="inline-flex items-center gap-1 text-[11px] font-medium text-ai hover:underline">
                <ExternalLink className="h-3 w-3" />
                View source
              </button>
            </PopoverTrigger>
            <PopoverContent side="top" className="w-80 text-xs">
              <div className="mb-1 font-semibold text-foreground">{issue.sourceLabel}</div>
              <div className="text-muted-foreground">{issue.sourceSnippet}</div>
              <a
                href={issue.sourceUrl}
                className="mt-2 inline-flex items-center gap-1 text-ai hover:underline"
              >
                Open source <ExternalLink className="h-3 w-3" />
              </a>
            </PopoverContent>
          </Popover>
        </div>

        {editing ? (
          <input
            value={value}
            onChange={(e) => setValue(e.target.value)}
            className="w-full rounded border border-ai/30 bg-background px-2 py-1.5 text-sm text-foreground outline-none focus:ring-2 focus:ring-ai/30"
            autoFocus
          />
        ) : (
          <div className="text-sm font-semibold text-foreground">{value}</div>
        )}
        <div className="mt-1.5 text-[11px] text-muted-foreground">Why: {issue.aiRationale}</div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 border-t border-border bg-muted/20 px-4 py-2.5">
        <button
          onClick={() => onAccept(value)}
          className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90"
        >
          <Check className="h-3.5 w-3.5" />
          Apply to CRM
        </button>
        {editing ? (
          <>
            <button
              onClick={() => setEditing(false)}
              className="inline-flex items-center gap-1.5 rounded-md border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground hover:bg-muted"
            >
              <Check className="h-3.5 w-3.5" /> Save edit
            </button>
            <button
              onClick={() => {
                setEditing(false);
                setValue(issue.aiSuggestion);
              }}
              className="inline-flex items-center gap-1 rounded-md px-2 py-1.5 text-xs text-muted-foreground hover:bg-muted"
            >
              <X className="h-3.5 w-3.5" />
              Cancel
            </button>
          </>
        ) : (
          <button
            onClick={() => setEditing(true)}
            className="inline-flex items-center gap-1.5 rounded-md border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground hover:bg-muted"
          >
            <Pencil className="h-3.5 w-3.5" />
            Fine-tune
          </button>
        )}
        <button
          onClick={() =>
            toast("Suggestion dismissed", {
              description: "Marked as not useful so the agent can learn from this signal.",
            })
          }
          className="inline-flex items-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <X className="h-3.5 w-3.5" />
          Not right
        </button>
        <a
          href={issue.sourceUrl}
          className="ml-auto text-[11px] font-medium text-muted-foreground hover:text-foreground hover:underline"
        >
          Source ↗
        </a>
      </div>
    </div>
  );
}
