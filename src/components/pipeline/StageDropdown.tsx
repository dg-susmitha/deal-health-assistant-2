import { ChevronDown, Check } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { stageProgress, type Stage } from "@/lib/pipeline-data";

const STAGES: Stage[] = ["Qualifying", "Proposal Sent", "Developing", "Negotiating", "Closing"];

type Props = {
  currentStage: Stage;
  stageDays: number;
  onSelect: (stage: Stage) => void;
  compact?: boolean;
};

export function StageDropdown({ currentStage, stageDays, onSelect, compact }: Props) {
  const progress = stageProgress(currentStage);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          onClick={(e) => e.stopPropagation()}
          className="group w-full rounded-md px-1 py-1 text-left transition-colors hover:bg-muted/60"
        >
          <div className="flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1 text-sm font-medium text-foreground group-hover:underline decoration-dotted underline-offset-4">
              {currentStage}
              <ChevronDown className="h-3 w-3 text-muted-foreground" />
            </span>
            <span className="text-xs text-muted-foreground">{stageDays} Days</span>
          </div>
          <div
            className={`mt-2 h-1.5 ${compact ? "w-full" : "w-40"} overflow-hidden rounded-full bg-muted`}
          >
            <div
              className="h-full rounded-full bg-primary transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-56" onClick={(e) => e.stopPropagation()}>
        <DropdownMenuLabel className="text-[10px] uppercase tracking-wider text-muted-foreground">
          Move to stage
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {STAGES.map((s) => {
          const active = s === currentStage;
          return (
            <DropdownMenuItem
              key={s}
              onSelect={() => !active && onSelect(s)}
              className={active ? "bg-muted/60" : ""}
            >
              <span className="flex-1">{s}</span>
              {active && <Check className="h-3.5 w-3.5 text-primary" />}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
