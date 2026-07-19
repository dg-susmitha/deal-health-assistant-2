import { useState, useMemo, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertTriangle,
  Sparkles,
  Check,
  Search,
  UserPlus,
  User,
  ArrowRight,
  ExternalLink,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Stage } from "@/lib/pipeline-data";

const existingContacts = [
  { name: "Todd Tolmac", title: "CEO" },
  { name: "Andy Farley", title: "VP of Sales" },
  { name: "Wade Warren", title: "Director of Sales" },
  { name: "Mike Peterson", title: "Sales Development Manager" },
  { name: "Sarah Chen", title: "Head of Legal" },
];

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onApprove: (contactName: string) => void;
  currentStage: Stage;
  targetStage: Stage;
};

export function StageGateModal({
  open,
  onOpenChange,
  onApprove,
  currentStage,
  targetStage,
}: Props) {
  const [selected, setSelected] = useState<string>("Todd Tolmac");
  const [query, setQuery] = useState("");
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    if (open) {
      setSelected("Todd Tolmac");
      setQuery("");
      setFocused(false);
    }
  }, [open]);

  const filtered = useMemo(
    () => existingContacts.filter((c) => c.name.toLowerCase().includes(query.toLowerCase())),
    [query],
  );

  const exactMatch = existingContacts.some(
    (c) => c.name.toLowerCase() === query.trim().toLowerCase(),
  );

  const pickContact = (name: string) => {
    setSelected(name);
    setQuery("");
    setFocused(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md gap-4 overflow-hidden border border-slate-200/80 bg-white/95 p-5 shadow-2xl backdrop-blur-xl dark:border-slate-800/80 dark:bg-slate-900/95 sm:rounded-2xl">
        <DialogHeader className="space-y-2">
          <div className="flex items-center justify-between">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-slate-100/80 px-2 py-0.5 text-[10px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              <span className="font-medium">{currentStage}</span>
              <ArrowRight className="h-2.5 w-2.5 text-slate-400" />
              <span className="font-semibold text-slate-900 dark:text-white">{targetStage}</span>
            </div>
            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-50 dark:bg-amber-950/30">
              <AlertTriangle className="h-3 w-3 text-amber-500" />
            </div>
          </div>
          <div className="space-y-0.5">
            <DialogTitle className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
              Moving to: {targetStage}
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500 dark:text-slate-400">
              You need a{" "}
              <span className="font-semibold text-slate-700 dark:text-slate-300">
                Primary Decision Maker
              </span>{" "}
              to enter this stage.
            </DialogDescription>
          </div>
        </DialogHeader>

        <div className="space-y-3.5">
          {/* Field Selection Area */}
          <div className="divide-y divide-slate-100 border-t border-b border-slate-100 dark:divide-slate-800 dark:border-slate-800">
            {selected && !focused && (
              <div className="grid grid-cols-[160px_1fr] items-center py-2.5">
                <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Primary Decision Maker
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-900 dark:text-white">{selected}</span>
                  <button
                    type="button"
                    onClick={() => setFocused(true)}
                    className="text-[11px] font-semibold text-indigo-600 hover:text-indigo-750 dark:text-indigo-400 dark:hover:text-indigo-350"
                  >
                    Change
                  </button>
                </div>
              </div>
            )}

            {(focused || !selected) && (
              <div className="relative py-2.5">
                <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 shadow-sm transition-all focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-500/10 dark:border-slate-800 dark:bg-slate-950 dark:focus-within:border-indigo-500">
                  <Search className="h-3.5 w-3.5 text-slate-400" />
                  <input
                    autoFocus
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search or add a contact..."
                    className="flex-1 bg-transparent text-xs outline-none placeholder:text-slate-400 dark:text-white"
                  />
                </div>
                <div className="absolute z-10 mt-1 max-h-44 w-full overflow-auto rounded-xl border border-slate-100 bg-white p-1 shadow-xl dark:border-slate-800 dark:bg-slate-900">
                  {filtered.map((c) => (
                    <button
                      key={c.name}
                      type="button"
                      onClick={() => pickContact(c.name)}
                      className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50"
                    >
                      <User className="h-3 w-3 text-slate-400" />
                      <span className="font-medium text-slate-700 dark:text-slate-300">
                        {c.name}
                      </span>
                      <span className="ml-auto text-[10px] text-slate-400">{c.title}</span>
                    </button>
                  ))}
                  {query.trim() && !exactMatch && (
                    <button
                      type="button"
                      onClick={() => pickContact(query.trim())}
                      className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs text-indigo-600 transition-colors hover:bg-indigo-50 dark:text-indigo-400 dark:hover:bg-indigo-950/30"
                    >
                      <UserPlus className="h-3 w-3 shrink-0" />
                      <span className="truncate">
                        Create: <span className="font-semibold">"{query.trim()}"</span>
                      </span>
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* AI Suggestion - Compact 1-liner with Hover Tooltip */}
          <div className="group relative flex items-center justify-between rounded-lg bg-indigo-50/40 px-3 py-2 text-[11px] border border-indigo-100/50 dark:bg-indigo-950/20 dark:border-indigo-900/20">
            <span className="text-slate-550 flex items-center gap-1.5">
              <Sparkles className="h-3 w-3 text-indigo-600 shrink-0" />
              AI Suggests:{" "}
              <button
                type="button"
                onClick={() => pickContact("Todd Tolmac")}
                className="font-semibold text-indigo-955 hover:underline dark:text-indigo-200"
              >
                Todd Tolmac (CEO)
              </button>
            </span>
            <div className="relative flex items-center gap-1.5">
              <span className="rounded-full bg-emerald-50 px-1.5 py-0.5 text-[9px] font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-600/10 dark:bg-emerald-950/30 dark:text-emerald-400">
                94% confidence
              </span>

              {/* Custom CSS Hover Tooltip on Source */}
              <div className="group/tooltip relative">
                <span className="cursor-help text-indigo-600 hover:text-indigo-850 hover:underline dark:text-indigo-400">
                  Source
                </span>
                <div className="pointer-events-auto absolute right-0 bottom-full mb-2 w-48 rounded-lg bg-slate-900 p-2.5 text-[10px] text-white opacity-0 shadow-lg transition-opacity duration-200 group-hover/tooltip:opacity-100 dark:bg-slate-955 z-20">
                  <p className="font-semibold text-indigo-300">Took from email</p>
                  <p className="mt-1 text-slate-350 leading-relaxed">
                    Todd was the primary recipient on the pricing proposal sent yesterday.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      onOpenChange(false);
                      setTimeout(() => {
                        const activityTabBtn = Array.from(
                          document.querySelectorAll("button, nav button"),
                        ).find((el) => el.textContent === "Activity");
                        if (activityTabBtn) (activityTabBtn as HTMLButtonElement).click();
                        const emailTarget =
                          document.getElementById("email-legal") ||
                          document.querySelector("[id^='email-']");
                        if (emailTarget)
                          emailTarget.scrollIntoView({ behavior: "smooth", block: "center" });
                      }, 100);
                    }}
                    className="mt-2 inline-flex items-center gap-1 font-semibold text-indigo-400 hover:text-indigo-300 hover:underline"
                  >
                    View email <ExternalLink className="h-2.5 w-2.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <DialogFooter className="mt-1 gap-2 sm:gap-0">
          <Button
            variant="ghost"
            onClick={() => onOpenChange(false)}
            className="h-9 rounded-xl px-4 text-xs font-semibold text-slate-500 hover:bg-slate-50 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            Cancel
          </Button>
          <Button
            onClick={() => selected && onApprove(selected)}
            disabled={!selected}
            className="h-9 gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-650 px-4 text-xs font-semibold text-white shadow-md shadow-indigo-500/10 transition-all hover:from-violet-700 hover:to-indigo-700 hover:shadow-indigo-500/20 active:scale-[0.98]"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Approve & Advance
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
