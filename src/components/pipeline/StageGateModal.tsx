import { useState, useMemo, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Sparkles,
  AlertTriangle,
  Search,
  Plus,
  Calendar,
  PhoneCall,
  Mail,
  ShieldCheck,
  Info,
  ExternalLink,
  ArrowUpRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Stage } from "@/lib/pipeline-data";

const existingContacts = [
  { name: "Todd Tolmac", title: "CEO", company: "Acme Corp" },
  { name: "Andy Farley", title: "VP of Sales", company: "Acme Corp" },
  { name: "Wade Warren", title: "Director of Sales", company: "Acme Corp" },
  { name: "Mike Peterson", title: "Sales Development Manager", company: "Acme Corp" },
  { name: "Sarah Chen", title: "Head of Legal", company: "Acme Corp" },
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
  targetStage,
}: Props) {
  const [selected, setSelected] = useState<string>("Todd Tolmac");
  const [query, setQuery] = useState("");
  const [dropdownOpen, setDropdownOpen] = useState(false);

  useEffect(() => {
    if (open) {
      setSelected("Todd Tolmac");
      setQuery("");
      setDropdownOpen(false);
    }
  }, [open]);

  const filtered = useMemo(
    () => existingContacts.filter((c) => c.name.toLowerCase().includes(query.toLowerCase())),
    [query],
  );

  const pickContact = (name: string) => {
    setSelected(name);
    setQuery("");
    setDropdownOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        onOpenAutoFocus={(e) => e.preventDefault()}
        className="max-w-2xl gap-5 overflow-hidden border border-slate-200 bg-white p-6 shadow-2xl sm:rounded-2xl dark:border-slate-800 dark:bg-slate-900"
      >
        {/* Header */}
        <DialogHeader className="space-y-1 text-left">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
              <ArrowUpRight className="h-5 w-5" />
            </div>
            <DialogTitle className="text-xl font-bold text-slate-900 dark:text-white">
              Move deal to {targetStage || "Proposal Sent"}
            </DialogTitle>
          </div>
        </DialogHeader>

        <div className="space-y-4">
          {/* Amber Missing Field Warning Card */}
          <div className="flex items-start gap-3 rounded-xl border border-amber-200/80 bg-amber-50/60 p-4 dark:border-amber-900/50 dark:bg-amber-950/20">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-600 dark:bg-amber-900/50 dark:text-amber-400">
              <AlertTriangle className="h-4 w-4" />
            </div>
            <div className="space-y-0.5 text-xs">
              <h4 className="font-bold text-amber-950 dark:text-amber-300">
                One required field is missing
              </h4>
              <p className="font-medium text-amber-900/90 dark:text-amber-400">
                Primary Decision Maker is required for this stage.
              </p>
              <p className="text-[11px] text-amber-700/80 dark:text-amber-500 font-medium">
                Add a Primary Decision Maker to continue.
              </p>
            </div>
          </div>

          {/* Search Contacts Bar */}
          <div className="flex items-center gap-2.5">
            <div className="relative flex-1">
              <div className="flex items-center gap-2 rounded-xl border border-slate-250 bg-white px-3.5 py-2.5 shadow-2xs transition focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-500/10 dark:border-slate-700 dark:bg-slate-950">
                <Search className="h-4 w-4 text-slate-400 shrink-0" />
                <input
                  value={query}
                  onFocus={() => setDropdownOpen(true)}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setDropdownOpen(true);
                  }}
                  placeholder="Search contacts or add a new decision maker..."
                  className="flex-1 bg-transparent text-xs outline-none placeholder:text-slate-400 dark:text-white font-medium"
                />
              </div>

              {dropdownOpen && (
                <div className="absolute z-20 mt-1.5 max-h-48 w-full overflow-auto rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl dark:border-slate-800 dark:bg-slate-900">
                  {filtered.map((c) => (
                    <button
                      key={c.name}
                      type="button"
                      onClick={() => pickContact(c.name)}
                      className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs transition-colors cursor-pointer ${
                        selected === c.name
                          ? "bg-indigo-50 text-indigo-900 font-bold dark:bg-indigo-950/50 dark:text-indigo-200"
                          : "hover:bg-slate-50 text-slate-700 dark:hover:bg-slate-800 dark:text-slate-300"
                      }`}
                    >
                      <div className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-100 text-[10px] font-bold text-slate-600">
                        {c.name.split(" ").map((n) => n[0]).join("")}
                      </div>
                      <span className="font-semibold">{c.name}</span>
                      <span className="ml-auto text-[10px] text-slate-400">{c.title}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => setDropdownOpen(true)}
              className="flex items-center gap-1.5 rounded-xl border border-slate-250 bg-white px-4 py-2.5 text-xs font-bold text-slate-800 shadow-2xs hover:bg-slate-50 transition cursor-pointer dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Plus className="h-3.5 w-3.5" />
              Add new
            </button>
          </div>

          {/* AI Recommendation Box */}
          <div className="rounded-2xl border border-indigo-200/80 bg-indigo-50/40 p-5 space-y-4 dark:border-indigo-900/40 dark:bg-indigo-950/20">
            {/* Header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-extrabold tracking-wider text-indigo-700 uppercase dark:text-indigo-300">
                <Sparkles className="h-4 w-4 text-indigo-600" />
                <span>AI RECOMMENDATION</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  onOpenChange(false);
                  setTimeout(() => {
                    const activityTabBtn = Array.from(
                      document.querySelectorAll("button, nav button"),
                    ).find((el) => el.textContent === "Activity");
                    if (activityTabBtn) (activityTabBtn as HTMLButtonElement).click();
                  }, 100);
                }}
                className="flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800 hover:underline dark:text-indigo-400 cursor-pointer"
              >
                View all evidence <ExternalLink className="h-3 w-3" />
              </button>
            </div>

            {/* Contact details & Confidence Row */}
            <div className="flex items-center gap-4 bg-white/70 p-3.5 rounded-xl border border-indigo-100/60 dark:bg-slate-900/60 dark:border-slate-800">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-sm font-black text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                TT
              </div>

              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-slate-900 dark:text-white">
                    Todd Tolmac
                  </span>
                  <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-extrabold text-emerald-800 border border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800">
                    CEO
                  </span>
                </div>
                <p className="text-xs text-slate-500 font-medium">Acme Corp</p>
              </div>

              <div className="h-8 w-px bg-slate-200 mx-2 dark:bg-slate-800 hidden sm:block" />

              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-emerald-100/80 px-3 py-1.5 text-center border border-emerald-200/80 dark:bg-emerald-950/60 dark:border-emerald-800">
                  <div className="text-sm font-black text-emerald-800 dark:text-emerald-300 leading-none">
                    94%
                  </div>
                  <div className="text-[9px] font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wide mt-0.5">
                    Confidence
                  </div>
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-300 font-medium max-w-xs leading-relaxed">
                  AI identified Todd as the most likely Primary Decision Maker.
                </p>
              </div>
            </div>

            {/* Why AI suggests this */}
            <div className="space-y-2 pt-1">
              <h5 className="text-xs font-bold text-slate-800 dark:text-slate-200">
                Why AI suggests this
              </h5>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {/* 1. Recent Meeting */}
                <div className="bg-white/60 p-3 rounded-xl border border-indigo-100/50 space-y-1 dark:bg-slate-900/40 dark:border-slate-800">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-slate-200">
                    <Calendar className="h-3.5 w-3.5 text-indigo-600" />
                    <span>Recent meeting</span>
                  </div>
                  <p className="text-[11px] text-slate-600 dark:text-slate-400 italic font-medium leading-snug">
                    "We'll need Todd's approval before signing."
                  </p>
                  <span className="text-[10px] text-slate-400 font-medium block pt-0.5">
                    Yesterday
                  </span>
                </div>

                {/* 2. Sales Call */}
                <div className="bg-white/60 p-3 rounded-xl border border-indigo-100/50 space-y-1 dark:bg-slate-900/40 dark:border-slate-800">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-slate-200">
                    <PhoneCall className="h-3.5 w-3.5 text-indigo-600" />
                    <span>Sales call</span>
                  </div>
                  <p className="text-[11px] text-slate-600 dark:text-slate-400 italic font-medium leading-snug">
                    "Todd is our executive sponsor."
                  </p>
                  <span className="text-[10px] text-slate-400 font-medium block pt-0.5">
                    Jul 22
                  </span>
                </div>

                {/* 3. Email Activity */}
                <div className="bg-white/60 p-3 rounded-xl border border-indigo-100/50 space-y-1 dark:bg-slate-900/40 dark:border-slate-800">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-slate-200">
                    <Mail className="h-3.5 w-3.5 text-indigo-600" />
                    <span>Email activity</span>
                  </div>
                  <p className="text-[11px] text-slate-600 dark:text-slate-400 font-medium leading-snug truncate">
                    Proposal sent to todd@acme.com
                  </p>
                  <span className="text-[10px] text-slate-400 font-medium block pt-0.5">
                    Jul 23
                  </span>
                </div>
              </div>
            </div>

            {/* Footnote */}
            <div className="flex items-center gap-1.5 text-[11px] text-slate-500 font-medium pt-1">
              <ShieldCheck className="h-3.5 w-3.5 text-indigo-600 shrink-0" />
              <span>AI suggestions are based on CRM data, activity history and integrations.</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
          <div className="flex items-start gap-2 bg-slate-100/80 p-2.5 rounded-xl max-w-sm dark:bg-slate-800/60">
            <Info className="h-3.5 w-3.5 text-slate-500 shrink-0 mt-0.5" />
            <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-snug font-medium">
              This will update the CRM before advancing the deal. All AI-assisted updates are recorded in the audit log.
            </p>
          </div>

          <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
            <Button
              variant="outline"
              type="button"
              onClick={() => onOpenChange(false)}
              className="h-10 rounded-xl border-slate-250 bg-white px-5 text-xs font-bold text-slate-700 hover:bg-slate-50 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={() => onApprove(selected)}
              className="h-10 gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 px-5 text-xs font-bold text-white shadow-md transition cursor-pointer"
            >
              <Sparkles className="h-4 w-4" />
              Accept & Move to {targetStage || "Proposal Sent"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
