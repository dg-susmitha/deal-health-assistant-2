import React, { useState } from "react";
import { useNavigate } from "@tanstack/react-router";

import {
  Shield,
  Bot,
  Zap,
  TrendingDown,
  TrendingUp,
  CheckCircle2,
  XCircle,
  Clock,
  Play,
  Pause,
  ArrowRight,
  Info,
  Settings2,
  Lock,
  Eye,
  AlertTriangle,
  ChevronRight,
  FileText,
  User,
  Users,
  Search,
  Filter,
  Flame,
  Check,
  Percent,
  Calendar,
  AlertCircle,
  Sparkles,
  ExternalLink,
  ChevronDown,
  FileSpreadsheet,
  Send,
  X,
  GitMerge,
  FileQuestion,
  ScrollText,
  Download,
} from "lucide-react";
import { toast } from "sonner";

interface DrilldownRecord {
  id: string;
  name: string;
  field: string;
  currentValue: string;
  suggestedValue: string;
  confidence: number;
  evidence: string;
  source: string;
  reason: string;
}

interface RootCauseItem {
  label: string;
  percentage: number;
}

interface HealthCard {
  id: string;
  title: string;
  count: number;
  trend: string;
  risk: "🚨 High Risk" | "🟠 Medium Risk" | "🟡 Low Risk";
  category: "Missing Data" | "Incorrect Data" | "Duplicate / Conflicting" | "Stale Data";
  subtitle: string;
  totalCount: number;
  rootCauses: RootCauseItem[];
  evidenceChecks: {
    transcript: boolean;
    email: boolean;
    crmHistory: boolean;
    calendar: boolean;
  };
  reasoning: string[];
  affected: DrilldownRecord[];
}

interface DecisionItem {
  id: string;
  priority: "HIGH" | "MEDIUM" | "LOW";
  issue: string;
  whyTitle: string;
  whyDetails: string[];
  recommendation: string;
  confidence: number;
  impact: string;
  evidence: string;
  observed: string;
  category: "Champion" | "Duplicates" | "Close Date" | "Legal" | "Competitor";
  affectedRecords?: Array<{
    dealName: string;
    field: string;
    currentValue: string;
    aiSuggestion: string;
    reason: string;
  }>;
}

interface AgentItem {
  name: string;
  status: "Running" | "Needs Policy Review" | "Idle";
  lastRun: string;
  recordsAnalyzed: number;
  actionsTaken: number;
  successRate: number;
  lastSuccessfulAction: string;
}

interface PolicyItem {
  id: string;
  policyName: string;
  targetObject?: string;
  targetField?: string;
  evaluationEngine?: "Agentic" | "Deterministic";
  status: "Enabled" | "Disabled" | "Needs Review";
  totalEnrolled?: number;
  activeEnrolled?: number;
  updatedBy?: string;
  updatedAt?: string;
  ownedBy?: string;
  agent?: string;
  mode?: string;
  lastTriggered?: string;
  successRate?: number;
  intelligentField?: string;
  targetScope?: string;
  dataSources?: string[];
  runTrigger?: string;
}

interface RecommendedPolicy {
  id: string;
  observed: string;
  recommendation: string;
  evidence: string;
  impact: string;
  confidence: number;
}

interface AuditEvent {
  id: string;
  timestamp: string;
  actor: string;
  isAi: boolean;
  action: string;
  source: string;
  confidence?: number;
  outcome: "Approved" | "Rejected" | "Auto Applied" | "Manual Update";
}

interface EventLog {
  id: string;
  updateType: "Create" | "Update" | "Delete";
  objectName: string;
  field: string;
  before: string;
  after: string;
  actorType: "Agent Suggested, Human Approved" | "Human" | "Agent Auto-Updated";
  actorName: string;
  ruleId: string;
  issueId: string;
  timestamp: string;
  source: string;
  dealName: string;
}

const initialEventLogs: EventLog[] = [
  {
    id: "evt-pendo-dm",
    updateType: "Update",
    objectName: "Opportunity",
    field: "Decision Maker",
    before: "--",
    after: "Todd Tolmac",
    actorType: "Agent Suggested, Human Approved",
    actorName: "Kevin Chen",
    ruleId: "rule-decision-maker-req",
    issueId: "iss-pendo-decision-maker",
    timestamp: "Just now",
    source: "Email activity (Jul 23, 10:14 AM)",
    dealName: "Pendo — Enterprise Renewal",
  },
  {
    id: "evt-1",
    updateType: "Update",
    objectName: "Opportunity",
    field: "Stage",
    before: "Discovery",
    after: "Proposal",
    actorType: "Agent Auto-Updated",
    actorName: "Opportunity Progression Agent",
    ruleId: "rule-auto-stage-progression",
    issueId: "iss-stage-mismatch",
    timestamp: "Today, 09:45 AM",
    source: "DocuSign NDA Signed Event",
    dealName: "Globex Corp",
  },
  {
    id: "evt-2",
    updateType: "Update",
    objectName: "Opportunity",
    field: "Close Date",
    before: "June 30",
    after: "Sept 30",
    actorType: "Agent Suggested, Human Approved",
    actorName: "Kevin Chen",
    ruleId: "rule-close-date-drift",
    issueId: "iss-verizon-close-date",
    timestamp: "Today, 08:30 AM",
    source: "Customer Email",
    dealName: "Acme Expansion",
  },
  {
    id: "evt-3",
    updateType: "Update",
    objectName: "Opportunity",
    field: "Competitor",
    before: "--",
    after: "HubSpot",
    actorType: "Human",
    actorName: "Pepper Potts",
    ruleId: "rule-competitor-update",
    issueId: "iss-missing-competitor",
    timestamp: "Yesterday, 04:15 PM",
    source: "Call Transcript review",
    dealName: "Atlas Software",
  },
  {
    id: "evt-4",
    updateType: "Update",
    objectName: "Opportunity",
    field: "Next Step",
    before: "TBD",
    after: "Schedule Demo",
    actorType: "Human",
    actorName: "AE User",
    ruleId: "manual-update",
    issueId: "none",
    timestamp: "Yesterday, 02:00 PM",
    source: "Salesforce UI",
    dealName: "TechCorp",
  },
  {
    id: "evt-5",
    updateType: "Update",
    objectName: "Opportunity",
    field: "Economic Buyer",
    before: "Missing",
    after: "Nudged",
    actorType: "Agent Auto-Updated",
    actorName: "Economic Buyer Validation Agent",
    ruleId: "rule-eb-missing-nudge",
    issueId: "iss-eb-missing",
    timestamp: "Yesterday, 11:00 AM",
    source: "Meeting Transcript",
    dealName: "Stark Industries",
  },
  {
    id: "evt-6",
    updateType: "Update",
    objectName: "Opportunity",
    field: "Champion",
    before: "None",
    after: "Peter Gibbons",
    actorType: "Agent Auto-Updated",
    actorName: "Champion Tracker Agent",
    ruleId: "rule-champion-match",
    issueId: "iss-champion-missing",
    timestamp: "2 days ago",
    source: "Gmail Email Body Match",
    dealName: "Initech Opportunity",
  },
  {
    id: "evt-7",
    updateType: "Update",
    objectName: "Opportunity",
    field: "Economic Buyer",
    before: "Unknown",
    after: "Gavin Belson",
    actorType: "Agent Suggested, Human Approved",
    actorName: "Kevin Chen",
    ruleId: "rule-eb-enrichment",
    issueId: "iss-eb-blank",
    timestamp: "3 days ago",
    source: "Calendar Invite",
    dealName: "Hooli CRM",
  },
  {
    id: "evt-8",
    updateType: "Update",
    objectName: "Opportunity",
    field: "Close Date",
    before: "Dec 31",
    after: "Nov 15",
    actorType: "Human",
    actorName: "AE User",
    ruleId: "manual-update",
    issueId: "none",
    timestamp: "3 days ago",
    source: "Salesforce UI",
    dealName: "Wayne Enterprises",
  },
];

interface BreakingDealIssue {
  name: string;
  field: string;
  reason: string;
}

interface BreakingItem {
  id: string;
  name: string;
  role: string;
  issuesCount: number;
  mostBrokenRule: string;
  mostBrokenRuleCount: number;
  secondBrokenRule: string;
  secondBrokenRuleCount: number;
  score: number;
  badge: string;
  badgeColor: string;
  iconColor: string;
  affectedDeals: BreakingDealIssue[];
}

const breakingViewData: Record<"ae" | "stage" | "type", BreakingItem[]> = {
  ae: [
    {
      id: "ae-jack",
      name: "Jack Newman",
      role: "Enterprise AE",
      issuesCount: 18,
      mostBrokenRule: "Missing Competitor Info",
      mostBrokenRuleCount: 8,
      secondBrokenRule: "Stale Close Date",
      secondBrokenRuleCount: 6,
      score: 64,
      badge: "High Risk",
      badgeColor: "bg-red-50 text-red-700 border-red-200",
      iconColor: "text-red-500",
      affectedDeals: [
        {
          name: "Acme Corp Opportunity",
          field: "Competitor",
          reason: "Transcript mentions competitor 'HubSpot' but CRM competitor field is blank.",
        },
        {
          name: "Beta Tech Expansion",
          field: "Close Date",
          reason: "Close date is in the past (June 15, 2026).",
        },
        {
          name: "Initech Corp Deal",
          field: "Competitor",
          reason:
            "Proposal PDF mentions 'Salesforce' as primary alternative, but not logged in CRM.",
        },
      ],
    },
    {
      id: "ae-sarah",
      name: "Sarah Jenkins",
      role: "Mid-Market AE",
      issuesCount: 12,
      mostBrokenRule: "Missing Economic Buyer",
      mostBrokenRuleCount: 5,
      secondBrokenRule: "Outdated Next Steps",
      secondBrokenRuleCount: 4,
      score: 78,
      badge: "Attention",
      badgeColor: "bg-amber-50 text-amber-700 border-amber-200",
      iconColor: "text-amber-500",
      affectedDeals: [
        {
          name: "Globex Corp",
          field: "Economic Buyer",
          reason:
            "Meeting transcript mentions EB 'Dianne Vance' but CRM has no contact marked as EB.",
        },
        {
          name: "Initech Opportunity",
          field: "Next Steps",
          reason: "Last Next Step updated 35 days ago; transcript shows 2 meetings since.",
        },
      ],
    },
    {
      id: "ae-mary",
      name: "Mary Bell",
      role: "Strategic AE",
      issuesCount: 8,
      mostBrokenRule: "Stale Close Date",
      mostBrokenRuleCount: 4,
      secondBrokenRule: "Missing Decision Criteria",
      secondBrokenRuleCount: 3,
      score: 89,
      badge: "Healthy",
      badgeColor: "bg-emerald-50 text-emerald-700 border-emerald-200",
      iconColor: "text-emerald-500",
      affectedDeals: [
        {
          name: "Atlas Co Deal",
          field: "Close Date",
          reason:
            "Close Date is July 10, 2026. Gong mentions contract under legal review, expected mid-August.",
        },
      ],
    },
  ],
  stage: [
    {
      id: "stage-neg",
      name: "Negotiation Stage",
      role: "Pipeline Stage",
      issuesCount: 15,
      mostBrokenRule: "Stale Close Date",
      mostBrokenRuleCount: 7,
      secondBrokenRule: "No Competitor Identified",
      secondBrokenRuleCount: 5,
      score: 70,
      badge: "High Risk",
      badgeColor: "bg-red-50 text-red-700 border-red-200",
      iconColor: "text-red-500",
      affectedDeals: [
        {
          name: "Acme Corp Opportunity",
          field: "Close Date",
          reason:
            "Deal is in Negotiation but Close Date is set to yesterday with no client-side activity.",
        },
        {
          name: "Globex Corp",
          field: "Competitor",
          reason: "Negotiation phase reached but Competitors field is set to 'Unknown'.",
        },
      ],
    },
    {
      id: "stage-prop",
      name: "Proposal Stage",
      role: "Pipeline Stage",
      issuesCount: 14,
      mostBrokenRule: "Missing Economic Buyer",
      mostBrokenRuleCount: 6,
      secondBrokenRule: "Decision Criteria Blank",
      secondBrokenRuleCount: 5,
      score: 75,
      badge: "Attention",
      badgeColor: "bg-amber-50 text-amber-700 border-amber-200",
      iconColor: "text-amber-500",
      affectedDeals: [
        {
          name: "Initech Opportunity",
          field: "Economic Buyer",
          reason:
            "Proposal sent but no contact designated as Economic Buyer in standard CRM layout.",
        },
        {
          name: "Beta Tech Expansion",
          field: "Decision Criteria",
          reason: "Proposal uploaded but 'Decision Criteria' field is empty.",
        },
      ],
    },
    {
      id: "stage-demo",
      name: "Demo Stage",
      role: "Pipeline Stage",
      issuesCount: 9,
      mostBrokenRule: "Outdated Next Steps",
      mostBrokenRuleCount: 4,
      secondBrokenRule: "No Paper Process Defined",
      secondBrokenRuleCount: 3,
      score: 91,
      badge: "Healthy",
      badgeColor: "bg-emerald-50 text-emerald-700 border-emerald-200",
      iconColor: "text-emerald-500",
      affectedDeals: [
        {
          name: "Atlas Co Deal",
          field: "Next Steps",
          reason: "Demo completed 10 days ago, next step field has not been updated since.",
        },
      ],
    },
  ],
  type: [
    {
      id: "type-new",
      name: "Enterprise New Business",
      role: "Deal Type",
      issuesCount: 22,
      mostBrokenRule: "Missing Competitor Info",
      mostBrokenRuleCount: 9,
      secondBrokenRule: "Missing Economic Buyer",
      secondBrokenRuleCount: 7,
      score: 67,
      badge: "High Risk",
      badgeColor: "bg-red-50 text-red-700 border-red-200",
      iconColor: "text-red-500",
      affectedDeals: [
        {
          name: "Acme Corp Opportunity",
          field: "Competitor",
          reason:
            "Enterprise deal over $100K with competitor field blank despite meeting mentions.",
        },
        {
          name: "Initech Opportunity",
          field: "Economic Buyer",
          reason: "Enterprise RFP completed but no Economic Buyer validated in contacts list.",
        },
      ],
    },
    {
      id: "type-mm",
      name: "Mid-Market Expansion",
      role: "Deal Type",
      issuesCount: 14,
      mostBrokenRule: "Stale Close Date",
      mostBrokenRuleCount: 6,
      secondBrokenRule: "Outdated Next Steps",
      secondBrokenRuleCount: 5,
      score: 82,
      badge: "Attention",
      badgeColor: "bg-amber-50 text-amber-700 border-amber-200",
      iconColor: "text-amber-500",
      affectedDeals: [
        {
          name: "Beta Tech Expansion",
          field: "Close Date",
          reason: "Expansion deal with past close date.",
        },
        { name: "Globex Corp", field: "Next Steps", reason: "Next steps stale for over 3 weeks." },
      ],
    },
    {
      id: "type-ren",
      name: "Renewals",
      role: "Deal Type",
      issuesCount: 5,
      mostBrokenRule: "Paper Process Blank",
      mostBrokenRuleCount: 3,
      secondBrokenRule: "Stale Close Date",
      secondBrokenRuleCount: 2,
      score: 94,
      badge: "Healthy",
      badgeColor: "bg-emerald-50 text-emerald-700 border-emerald-200",
      iconColor: "text-emerald-500",
      affectedDeals: [
        {
          name: "Atlas Co Deal",
          field: "Paper Process",
          reason: "Renewal contract is due next month, paper process is blank.",
        },
      ],
    },
  ],
};

export function DataQualityCenter({
  initialTab = "overview",
  hideHeader = false,
  showOnlyDataHealth = false,
}: {
  initialTab?: "overview" | "policies" | "reports" | "event-logs";
  hideHeader?: boolean;
  showOnlyDataHealth?: boolean;
}) {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<"overview" | "policies" | "reports" | "event-logs">(
    initialTab,
  );

  React.useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  React.useEffect(() => {
    if (hideHeader && initialTab === "reports") {
      setForecastReportState("ready");
    }
  }, [hideHeader, initialTab]);

  const [isFixNowSidebarOpen, setIsFixNowSidebarOpen] = useState(false);
  const [nudgedAes, setNudgedAes] = useState<string[]>([]);
  const [incorrectCloseDateStatus, setIncorrectCloseDateStatus] = useState<
    "pending" | "approved" | "rejected"
  >("pending");
  const [editableCloseDate, setEditableCloseDate] = useState("2026-09-15");
  const [selectedNudgeIssues, setSelectedNudgeIssues] = useState<string[]>([]);
  const [isMaryBellExpanded, setIsMaryBellExpanded] = useState(true);

  // AI Review Queue states
  const [reviewTab, setReviewTab] = useState<"needs-approval" | "needs-ae" | "auto-resolved">(
    "needs-approval",
  );
  const [expandedReviewCard, setExpandedReviewCard] = useState<string | null>("app-close-date");
  const [selectedReviewIds, setSelectedReviewIds] = useState<string[]>([]);
  const [evidenceModalItem, setEvidenceModalItem] = useState<Record<string, unknown> | null>(null);

  // Inline edits for suggestions
  const [editableStage, setEditableStage] = useState("Negotiation");
  const [editableCompetitor, setEditableCompetitor] = useState("HubSpot");
  const [acmeCloseDate, setAcmeCloseDate] = useState("2026-09-30");

  // AE Field Inputs for direct Admin override editing
  const [globexEbInput, setGlobexEbInput] = useState("");
  const [betaNextStepInput, setBetaNextStepInput] = useState("2026-07-10");

  // Active Issues Lists to allow immediate row removal upon action
  const [activeTableIssues, setActiveTableIssues] = useState<string[]>([
    "acme-close-date",
    "atlas-competitor",
    "globex-stage",
  ]);
  const [activeAeIssues, setActiveAeIssues] = useState<string[]>(["globex-missing", "beta-stale"]);

  const [selectedHealthCard, setSelectedHealthCard] = useState<string | null>("hc-high");
  const [isInsightsBannerDismissed, setIsInsightsBannerDismissed] = useState(false);
  const [selectedHeatmapCell, setSelectedHeatmapCell] = useState<{
    stage: string;
    category: string;
  } | null>(null);

  // Custom states for "Where is data breaking?" dropdown view & drilldown modal
  const [breakingView, setBreakingView] = useState<"ae" | "stage" | "type">("ae");
  const [breakingDrilldownItem, setBreakingDrilldownItem] = useState<BreakingItem | null>(null);
  const [expandedEvidenceId, setExpandedEvidenceId] = useState<string | null>(null);
  const [expandedDealsId, setExpandedDealsId] = useState<string | null>(null);
  const [selectedRecords, setSelectedRecords] = useState<string[]>([]);
  const [activeTableTab, setActiveTableTab] = useState<"needs-approval" | "needs-ae">(
    "needs-approval",
  );
  const [expandedTableRows, setExpandedTableRows] = useState<string[]>(["acme-close-date"]);
  const [selectedTableRows, setSelectedTableRows] = useState<string[]>([]);
  const [activeConfidenceFilter, setActiveConfidenceFilter] = useState<
    "all" | "high" | "medium" | "low"
  >("all");
  const [activeIssueTypeFilter, setActiveIssueTypeFilter] = useState<
    "all" | "close-date" | "competitor" | "stage"
  >("all");
  const [activeAeIssueTypeFilter, setActiveAeIssueTypeFilter] = useState<
    "all" | "economic-buyer" | "next-step"
  >("all");
  const [adminUpdates, setAdminUpdates] = useState<Record<string, string>>({});
  const [feedbackModalRow, setFeedbackModalRow] = useState<string | null>(null);
  const [rejectionFeedback, setRejectionFeedback] = useState("");
  const [hoveredSourceRow, setHoveredSourceRow] = useState<string | null>(null);

  // Rule Builder Modal State
  const [isRuleBuilderModalOpen, setIsRuleBuilderModalOpen] = useState(false);
  const [selectedIntelligentField, setSelectedIntelligentField] = useState("Close Date");

  // Event Log and Breaking Data States
  const [eventLogSearchQuery, setEventLogSearchQuery] = useState("");
  const [eventLogActionFilter, setEventLogActionFilter] = useState("All");
  const [eventLogActorFilter, setEventLogActorFilter] = useState("All");
  const [breakingSortField, setBreakingSortField] = useState<"name" | "score" | "issuesCount">(
    "issuesCount",
  );
  const [breakingSortOrder, setBreakingSortOrder] = useState<"asc" | "desc">("desc");
  const [dataSources, setDataSources] = useState({
    emails: true,
    meetings: true,
    calls: false,
  });
  const [agentPrompt, setAgentPrompt] = useState(
    "Review recent meeting/call transcripts, and emails to identify the anticipated contract signature date. Ignore generic timelines; look for specific month/day commitments.",
  );
  const [scopeType, setScopeType] = useState<"workspace" | "team" | "dealType">("team");
  const [scopeTarget, setScopeTarget] = useState("East Sales Team");
  const [agentAutonomy, setAgentAutonomy] = useState("hybrid");
  const [updateFrequency, setUpdateFrequency] = useState("Daily");

  const [isIntelligentField, setIsIntelligentField] = useState(true);
  const [selectedSources, setSelectedSources] = useState<string[]>(["Call transcripts", "Emails"]);
  const [agentRunFrequency, setAgentRunFrequency] = useState<"TIME_BASED" | "MANUAL_RUN" | "EVENT_BASED">("EVENT_BASED");
  const [ruleEnforcement, setRuleEnforcement] = useState<"HARD_RULE" | "SOFT_RULE">("SOFT_RULE");
  const [agentAutonomyType, setAgentAutonomyType] = useState<"HYBRID" | "SUGGEST_ONLY" | "AUTOUPDATE_ALWAYS">("HYBRID");
  const [eventRules, setEventRules] = useState<Array<{ field: string; operator: string; value: string }>>([
    { field: "Stage", operator: "changes to", value: "Negotiation" }
  ]);

  const addRuleCondition = () => {
    setEventRules(prev => [...prev, { field: "Primary Decision Maker", operator: "is empty", value: "" }]);
  };
  const removeRuleCondition = (index: number) => {
    setEventRules(prev => prev.filter((_, i) => i !== index));
  };

  // Reports Tab States
  const [forecastReportState, setForecastReportState] = useState<"idle" | "running" | "ready">(
    "idle",
  );
  const [isCopilotDrawerOpen, setIsCopilotDrawerOpen] = useState(false);
  const [copilotChatState, setCopilotChatState] = useState<"greet" | "explain" | "prioritize" | "fix">("greet");
  const [copilotViewMode, setCopilotViewMode] = useState<"modal" | "panel">("modal");
  const [copilotStep, setCopilotStep] = useState<number>(0);
  const [copilotActionStatus, setCopilotActionStatus] = useState<"idle" | "processing" | "success">(
    "idle",
  );
  const [copilotSlackStatus, setCopilotSlackStatus] = useState<"idle" | "processing" | "success">(
    "idle",
  );
  const [copilotInputText, setCopilotInputText] = useState("");
  const [selectedCopilotIssues, setSelectedCopilotIssues] = useState<number[]>([0, 1, 2, 3, 4]);

  // In-chat dynamic issue resolution and policy builder states
  const [issue1Action, setIssue1Action] = useState<"approve" | "nudge" | null>(null);
  const [issue2Action, setIssue2Action] = useState<"approve" | "nudge" | null>(null);
  const [inChatPolicy1Enabled, setInChatPolicy1Enabled] = useState(true);
  const [inChatPolicy2Enabled, setInChatPolicy2Enabled] = useState(true);
  const [inChatPolicy1Sources, setInChatPolicy1Sources] = useState({ gong: true, gmail: true });
  const [inChatPolicy2Trigger, setInChatPolicy2Trigger] = useState("Negotiation");
  const [inChatPoliciesSaved, setInChatPoliciesSaved] = useState(false);
  const [isInChatSaving, setIsInChatSaving] = useState(false);

  // Fix with Copilot Policy Builder Modal States
  const [isFixCopilotModalOpen, setIsFixCopilotModalOpen] = useState(false);
  const [areCopilotPoliciesSaved, setAreCopilotPoliciesSaved] = useState(false);
  const [isSavingCopilotPolicies, setIsSavingCopilotPolicies] = useState(false);
  const [copilotSelectedFixType, setCopilotSelectedFixType] = useState<
    "intelligent" | "stage_gate"
  >("intelligent");
  const [copilotTargetField, setCopilotTargetField] = useState("Close Date");
  const [copilotSources, setCopilotSources] = useState({
    gongTranscripts: true,
    gmailThreads: true,
  });
  const [copilotAgentPrompt, setCopilotAgentPrompt] = useState(
    "Identify anticipated contract signature dates from conversations. Ignore generic timelines.",
  );
  const [copilotAgentAutonomy, setCopilotAgentAutonomy] = useState("hybrid");
  const [copilotCondition, setCopilotCondition] = useState(
    "IF Deal Stage = Negotiation AND Meeting is Logged",
  );
  const [copilotNextStepTargetField, setCopilotNextStepTargetField] = useState("Next Step");
  const [copilotNextStepPrompt, setCopilotNextStepPrompt] = useState(
    "Extract the exact next step agreed upon at the end of the meeting transcript. Reject placeholder text.",
  );
  const [copilotEnforcementLevel, setCopilotEnforcementLevel] = useState("soft-rule");
  const [policyTriggerType, setPolicyTriggerType] = useState<"time" | "event">("time");

  const [verizonProposedDate, setVerizonProposedDate] = useState("Sept 30, 2026");
  const [isVerizonEditing, setIsVerizonEditing] = useState(false);
  const [verizonEditValue, setVerizonEditValue] = useState("Sept 30, 2026");

  const [globexProposedSteps, setGlobexProposedSteps] = useState("Send technical trial agreement");
  const [isGlobexEditing, setIsGlobexEditing] = useState(false);
  const [globexEditValue, setGlobexEditValue] = useState("Send technical trial agreement");

  const [verizonCurrentDate, setVerizonCurrentDate] = useState("June 30, 2026");
  const [isVerizonCurrentEditing, setIsVerizonCurrentEditing] = useState(false);
  const [verizonCurrentEditValue, setVerizonCurrentEditValue] = useState("June 30, 2026");

  const [globexCurrentSteps, setGlobexCurrentSteps] = useState("[Blank]");
  const [isGlobexCurrentEditing, setIsGlobexCurrentEditing] = useState(false);
  const [globexCurrentEditValue, setGlobexCurrentEditValue] = useState("[Blank]");

  const [eventLogs, setEventLogs] = useState<EventLog[]>(initialEventLogs);


  const toggleRowExpand = (rowId: string) => {
    setExpandedTableRows((prev) =>
      prev.includes(rowId) ? prev.filter((id) => id !== rowId) : [...prev, rowId],
    );
  };

  const toggleRowSelect = (rowId: string) => {
    setSelectedTableRows((prev) =>
      prev.includes(rowId) ? prev.filter((id) => id !== rowId) : [...prev, rowId],
    );
  };

  // AI Policy Creation Flow State
  const [isPolicyDrawerOpen, setIsPolicyDrawerOpen] = useState(false);
  const [policyEnabled, setPolicyEnabled] = useState(true);
  const [evaluationEngine, setEvaluationEngine] = useState<"deterministic" | "agentic">("agentic");
  const [policySeverity, setPolicySeverity] = useState<"Critical" | "High" | "Medium" | "Low">("High");
  const [policyEnforcementLevel, setPolicyEnforcementLevel] = useState<"soft" | "hard">("soft");
  const [policyAgentAutonomy, setPolicyAgentAutonomy] = useState<"suggest_only" | "hybrid">("hybrid");
  const [policyTargetObject, setPolicyTargetObject] = useState("Opportunity");
  const [policyTargetField, setPolicyTargetField] = useState("Decision Maker");
  const [policyIsMandatory, setPolicyIsMandatory] = useState(true);
  const [policyTriggerCondition, setPolicyTriggerCondition] = useState("When Deal Stage changes to Proposal Sent");
  const [policySources, setPolicySources] = useState({
    emails: true,
    meetingTranscripts: true,
    callTranscripts: true,
    webResearch: false,
  });
  const [policyScopeFilters, setPolicyScopeFilters] = useState([
    { field: "Team", operator: "is", value: "Enterprise" },
    { field: "Deal Type", operator: "is", value: "New Business" },
  ]);
  const [policyDrawerStep, setPolicyDrawerStep] = useState<number>(1);
  const [isGeneratingPolicy, setIsGeneratingPolicy] = useState(false);
  const [creationMethod, setCreationMethod] = useState<"manual" | "ai">("manual");
  const [expandedIntField, setExpandedIntField] = useState<string | null>(null);
  const [policyType, setPolicyType] = useState<"intelligent" | "stage_gate">("intelligent");
  const [intelligentTargetField, setIntelligentTargetField] = useState<string>("Close Date");
  const [intelligentSources, setIntelligentSources] = useState({
    gong: true,
    gmail: true,
    calendar: false,
    salesloft: false,
  });
  const [policyForm, setPolicyForm] = useState({
    prompt: "",
    policyName: "",
    scopeObject: "Deal",
    scopePipeline: "All",
    scopeTransition: "Proposal → Negotiation",
    detectionLogic: "",
    evidenceSources: {
      crm: true,
      transcripts: true,
      emails: true,
      calendar: true,
      salesloft: false,
    },
    confidenceThreshold: 95,
    autonomyLevel: "Hybrid" as
      "Hybrid" | "Human-in-the-Loop" | "Copilot-Only",
    enforcementMode: "Soft Rule" as "Hard Rule" | "Soft Rule" | "Silent",
    intelligentFields: [
      {
        name: "Primary Decision Maker",
        enabled: true,
        prompt:
          "Identify the Primary Decision Maker based on customer conversations. Ignore internal employees and influencers.",
      },
      {
        name: "Champion",
        enabled: false,
        prompt: "Locate the Champion who actively sells on our behalf internally.",
      },
      {
        name: "Competitor",
        enabled: false,
        prompt: "Extract competitors mentioned or being evaluated by the customer.",
      },
      {
        name: "Close Date",
        enabled: false,
        prompt: "Infer target close date from mutual plan milestones and verbal agreements.",
      },
      {
        name: "Next Step",
        enabled: false,
        prompt: "Capture next actions, ownership, and committed dates discussed.",
      },
      {
        name: "Economic Buyer",
        enabled: false,
        prompt: "Identify the individual with budget authority and signing power.",
      },
      {
        name: "Mutual Action Plan",
        enabled: false,
        prompt: "Extract mutual milestones, dates, and buyer commitments.",
      },
      {
        name: "Procurement Contact",
        enabled: false,
        prompt: "Locate procurement/legal team member contacts and roles.",
      },
    ],
    estimatedImpact:
      "Applies to 164 opportunities • Expected forecast improvement: 8% • Estimated auto-filled records: 132",
    conjunction: "AND" as "AND" | "OR",
    visualRules: [
      { field: "Stage", operator: "changes to", value: "Negotiation" },
      { field: "Primary Decision Maker", operator: "is empty", value: "" },
    ],
    sourcesConfig: {
      crm: {
        priority: "Primary",
        lookback: 30,
        activityTypes: ["Audit logs", "Field updates"],
        inclusionRules: "Include all production records",
      },
      transcripts: {
        priority: "Primary",
        lookback: 60,
        activityTypes: ["Chorus/Gong", "Zoom transcripts"],
        inclusionRules: "Exclude internal syncs",
      },
      emails: {
        priority: "Secondary",
        lookback: 60,
        activityTypes: ["Inbound", "Outbound"],
        inclusionRules: "Exclude internal domains",
      },
      calendar: {
        priority: "Secondary",
        lookback: 30,
        activityTypes: ["Invites", "Organizer notes"],
        inclusionRules: "Include customer attendees",
      },
      salesloft: {
        priority: "Tertiary",
        lookback: 30,
        activityTypes: ["Tasks", "Cadence logs"],
        inclusionRules: "Include customer replies",
      },
    },
    exceptions: {
      enterpriseOver1M: true,
      strategicAccounts: false,
      renewals: false,
      specificTeams: "",
    },
    governance: {
      owner: "Kevin Chen",
      reviewFrequency: "Monthly",
      recipients: "revops-alerts@salesloft.com",
      expirationDate: "2026-12-31",
      auditLoggingEnabled: true,
    },
  });

  // Helper functions for dynamic Policy Creation steps
  const getTotalSteps = () => {
    if (creationMethod === "manual") {
      return policyType === "stage_gate" ? 3 : 4;
    } else {
      return policyType === "stage_gate" ? 4 : 5;
    }
  };

  const getVisualStepIndex = () => {
    if (creationMethod === "manual") {
      if (policyType === "stage_gate" && policyDrawerStep >= 3) {
        return policyDrawerStep - 1;
      }
      return policyDrawerStep;
    } else {
      if (policyType === "stage_gate" && policyDrawerStep >= 4) {
        return policyDrawerStep - 1;
      }
      return policyDrawerStep;
    }
  };

  // Health Overview Data - 4 Categories of Data Gaps (Sorted by Severity)
  const [healthCards, setHealthCards] = useState<HealthCard[]>([
    {
      id: "hc-close-date",
      title: "Missing Close Date",
      count: 154,
      trend: "↑12 this week",
      risk: "🚨 High Risk",
      category: "Missing Data",
      subtitle: "Prevents accurate pipeline forecasting",
      totalCount: 154,
      rootCauses: [
        { label: "AE forgot after customer meeting", percentage: 68 },
        { label: "Workflow automation skipped update", percentage: 18 },
        { label: "CRM sync failure between systems", percentage: 9 },
        { label: "Unknown / Manual override", percentage: 5 },
      ],
      evidenceChecks: { transcript: true, email: true, crmHistory: true, calendar: false },
      reasoning: [
        "Contract negotiations are active but field was blanked during import.",
        "AE logged next steps suggesting closing signature within the current quarter.",
        "Previous forecast status remains set to Commit.",
      ],
      affected: [
        {
          id: "rec-close-1",
          name: "Acme Corp — Expansion",
          field: "Close Date",
          currentValue: "— (Empty)",
          suggestedValue: "August 25, 2026",
          confidence: 96,
          evidence: "'We expect legal approval by Aug 20 and can sign right after.'",
          source: "Meeting Transcript",
          reason: "Negotiation is in late stages, pricing accepted.",
        },
        {
          id: "rec-close-2",
          name: "Snowflake — Platform Deal",
          field: "Close Date",
          currentValue: "— (Empty)",
          suggestedValue: "September 15, 2026",
          confidence: 94,
          evidence: "'Looping in legal team. Budget approval scheduled for Sept 10.'",
          source: "Email Conversation",
          reason: "AE mentioned deal pushed past August.",
        },
        {
          id: "rec-close-3",
          name: "Datadog — Integration Project",
          field: "Close Date",
          currentValue: "— (Empty)",
          suggestedValue: "July 31, 2026",
          confidence: 97,
          evidence: "Calendar event: 'Sign-off sync' scheduled for last week of July.",
          source: "Calendar Meeting",
          reason: "Mutual Action Plan highlights sign-off by end of month.",
        },
      ],
    },
    {
      id: "hc-incorrect-stage",
      title: "Incorrect Opportunity Stage",
      count: 76,
      trend: "↑5 this week",
      risk: "🚨 High Risk",
      category: "Incorrect Data",
      subtitle: "Semantic mismatches between CRM and conversations",
      totalCount: 76,
      rootCauses: [
        { label: "Stage progression rules not understood by AE", percentage: 55 },
        { label: "Deals stalled without manual update", percentage: 25 },
        { label: "Salesforce automation delay", percentage: 15 },
        { label: "Incorrect manual input", percentage: 5 },
      ],
      evidenceChecks: { transcript: true, email: true, crmHistory: false, calendar: true },
      reasoning: [
        "Customer approved commercial pricing proposal.",
        "Procurement documents share redline reviews in thread history.",
        "Meeting transcript mentions buyer final signoff process starting.",
      ],
      affected: [
        {
          id: "rec-stage-1",
          name: "Stripe — Enterprise Expansion",
          field: "Opportunity Stage",
          currentValue: "Discovery",
          suggestedValue: "Negotiation",
          confidence: 98,
          evidence: "'Pricing model approved by Sarah. Send over final MSA redlines.'",
          source: "Meeting Transcript",
          reason: "Commercial terms and economic buyer are validated.",
        },
        {
          id: "rec-stage-2",
          name: "Zoom — API Integration",
          field: "Competitor",
          currentValue: "Outreach",
          suggestedValue: "Gong",
          confidence: 97,
          evidence: "'We are wrapping up our evaluation of Gong. Outreach is out.'",
          source: "Email Conversation",
          reason: "Semantic evaluation of Gong competitor replace.",
        },
        {
          id: "rec-stage-3",
          name: "Atlassian — Scale Contract",
          field: "Opportunity Stage",
          currentValue: "Qualification",
          suggestedValue: "Demo",
          confidence: 92,
          evidence: "GTM Calendar event: 'Atlassian Platform Architecture Demo' completed.",
          source: "Calendar Meeting",
          reason: "Technical architecture evaluation stage concluded.",
        },
      ],
    },
    {
      id: "hc-next-step",
      title: "Missing Next Step",
      count: 91,
      trend: "Mostly Proposal Stage",
      risk: "🟠 Medium Risk",
      category: "Missing Data",
      subtitle: "Deals moving without follow-ups scheduled",
      totalCount: 91,
      rootCauses: [
        { label: "Reps logging actions in notes instead of fields", percentage: 70 },
        { label: "Meeting completed without setting follow-up", percentage: 20 },
        { label: "Calendar event auto-sync disabled", percentage: 10 },
      ],
      evidenceChecks: { transcript: false, email: true, crmHistory: true, calendar: true },
      reasoning: [
        "Proposal Sent stage requires active follow-up schedules.",
        "No future calendar events exist for this corporate domain.",
        "AE activity log shows no emails sent in the last 7 days.",
      ],
      affected: [
        {
          id: "rec-step-1",
          name: "Clari — Renewal",
          field: "Next Step",
          currentValue: "— (Empty)",
          suggestedValue: "Schedule renewal pricing call",
          confidence: 89,
          evidence: "'Let's check back next week to map the renewal schedule.'",
          source: "Email Conversation",
          reason: "Contract expires in 30 days, no upcoming sync.",
        },
        {
          id: "rec-step-2",
          name: "HubSpot — Growth Addon",
          field: "Next Step",
          currentValue: "— (Empty)",
          suggestedValue: "Send technical specs proposal",
          confidence: 91,
          evidence: "'Send us the API specs doc before Friday's call.'",
          source: "Meeting Transcript",
          reason: "Action item assigned to AE in closing transcripts.",
        },
      ],
    },
    {
      id: "hc-duplicates",
      title: "Duplicate Accounts",
      count: 21,
      trend: "AI can auto-merge 18",
      risk: "🟡 Low Risk",
      category: "Duplicate / Conflicting",
      subtitle: "Conflicting owners and records in CRM",
      totalCount: 21,
      rootCauses: [
        { label: "Self-serve trial signups bypassing sales router", percentage: 60 },
        { label: "Marketing list upload duplicate accounts", percentage: 25 },
        { label: "AE manual account creation", percentage: 15 },
      ],
      evidenceChecks: { transcript: false, email: false, crmHistory: true, calendar: false },
      reasoning: [
        "Corporate domains match precisely (e.g. acme.com).",
        "Physical headquarters address aligns within 98% accuracy.",
        "Conflicting owners assigned to duplicate records (Kevin vs Sarah).",
      ],
      affected: [
        {
          id: "rec-dup-1",
          name: "Acme Inc. vs Acme Co.",
          field: "Account Merge",
          currentValue: "Separate Records",
          suggestedValue: "Merge into 'Acme Inc.'",
          confidence: 99,
          evidence: "Domains match: 'acme.com'. Headquarter addresses identical.",
          source: "CRM History",
          reason: "Dianne Russell is economic buyer on both duplicates.",
        },
        {
          id: "rec-dup-2",
          name: "Stripe Technologies vs Stripe Inc.",
          field: "Account Merge",
          currentValue: "Separate Records",
          suggestedValue: "Merge into 'Stripe Inc.'",
          confidence: 98,
          evidence: "Same corporate domain. Owner: Kevin Chen vs Sarah Jenkins.",
          source: "CRM History",
          reason: "Duplicates created via Salesforce and Salesloft syncing discrepancy.",
        },
      ],
    },
  ]);

  // Overview Recommended Actions (Governance Rules)
  const [decisions, setDecisions] = useState<DecisionItem[]>([
    {
      id: "dec-1",
      priority: "HIGH",
      category: "Champion",
      issue: "64 Proposal opportunities are missing MEDDPICC Champion details.",
      whyTitle: "Observed in the last 14 days:",
      whyDetails: [
        "38% of Proposal opportunities are missing MEDDPICC Champion details.",
        "Forecast accuracy dropped by 11%.",
        "Pattern detected across 642 opportunities.",
      ],
      recommendation: "Create a reminder policy for AEs after 24 hours.",
      confidence: 97,
      impact: "Reduce forecast risk by 11%.",
      evidence:
        "Analysis of 188 closed-lost deals from past quarter shows 82% lacked a verified champion during negotiating stage.",
      observed:
        "Out of 94 active pipeline opportunities in Proposal stage, 64 currently have empty Champion values.",
      affectedRecords: [
        {
          dealName: "Acme Corp — Expansion Opportunity",
          field: "MEDDPICC Champion",
          currentValue: "— (Not Set)",
          aiSuggestion: "Suggest Dianne Russell (Procurement Director)",
          reason: "Identified via email thread as primary negotiator.",
        },
        {
          dealName: "Snowflake — Platform Deal",
          field: "MEDDPICC Champion",
          currentValue: "— (Not Set)",
          aiSuggestion: "Suggest James Finch (VP Engineering)",
          reason: "Attended last 3 sync meetings and approved architect plan.",
        },
      ],
    },
    {
      id: "dec-2",
      priority: "HIGH",
      category: "Duplicates",
      issue: "18 duplicate Accounts detected.",
      whyTitle: "Observed in the last 14 days:",
      whyDetails: [
        "Duplicate accounts are routing to conflicting account executives.",
        "Average response time on duplicate accounts increased by 42%.",
        "CRM syncing errors occurred on 12 duplicate records.",
      ],
      recommendation: "Automatically merge duplicate Accounts.",
      confidence: 98,
      impact: "Eliminates account owner friction and prevents double-attribution.",
      evidence:
        "System matching flagged duplicates: e.g., 'Acme Inc.' & 'Acme Co.' both sharing 'acme.com' domain and matching billing postal codes.",
      observed: "Detected across 18 unique domains with overlapping owner assignments.",
      affectedRecords: [
        {
          dealName: "Acme Inc. vs Acme Co.",
          field: "Account Name (Duplicate)",
          currentValue: "Separate Accounts",
          aiSuggestion: "Merge into 'Acme Inc.'",
          reason: "Billing address matches, both share 'acme.com' email domain.",
        },
      ],
    },
  ]);

  // Event Log - Audit Trail
  const [events, setEvents] = useState<AuditEvent[]>([
    {
      id: "evt-1",
      timestamp: "10:42 AM",
      actor: "Kevin Chen",
      isAi: false,
      action: "Approved Competitor update: Outreach → Gong for Zoom API Integration deal",
      source: "Meeting Transcript",
      outcome: "Approved",
    },
    {
      id: "evt-2",
      timestamp: "10:31 AM",
      actor: "Duplicate Detection Agent",
      isAi: true,
      action: "Automatically merged 12 duplicate accounts matching domains and billing addresses",
      source: "CRM History",
      confidence: 99,
      outcome: "Auto Applied",
    },
    {
      id: "evt-3",
      timestamp: "10:15 AM",
      actor: "Sarah Jenkins",
      isAi: false,
      action: "Rejected Stage recommendation (Discovery → Negotiation) on Shopify deal",
      source: "Manual Update",
      outcome: "Rejected",
    },
    {
      id: "evt-4",
      timestamp: "09:52 AM",
      actor: "Forecast Consistency Agent",
      isAi: true,
      action: "Generated 18 Close Date update recommendations",
      source: "CRM History",
      confidence: 94,
      outcome: "Auto Applied",
    },
  ]);

  const [agents, setAgents] = useState<AgentItem[]>([
    {
      name: "Opportunity Progression Agent",
      status: "Running",
      lastRun: "2 minutes ago",
      recordsAnalyzed: 4321,
      actionsTaken: 118,
      successRate: 96,
      lastSuccessfulAction: "Updated 32 Opportunity Stages",
    },
    {
      name: "Duplicate Detection Agent",
      status: "Running",
      lastRun: "5 minutes ago",
      recordsAnalyzed: 1824,
      actionsTaken: 12,
      successRate: 98,
      lastSuccessfulAction: "Merged 12 Duplicate Accounts",
    },
    {
      name: "Meeting Intelligence Agent",
      status: "Running",
      lastRun: "12 minutes ago",
      recordsAnalyzed: 843,
      actionsTaken: 45,
      successRate: 94,
      lastSuccessfulAction: "Generated 18 Recommendations",
    },
    {
      name: "Forecast Consistency Agent",
      status: "Needs Policy Review",
      lastRun: "1 hour ago",
      recordsAnalyzed: 1205,
      actionsTaken: 89,
      successRate: 91,
      lastSuccessfulAction: "Flagged 9 Stale Closed Dates",
    },
  ]);

  const [policies, setPolicies] = useState<PolicyItem[]>([
    {
      id: "pol-0",
      policyName: "Decision Maker Required",
      targetObject: "Opportunity",
      targetField: "Primary Decision Maker",
      evaluationEngine: "Agentic",
      status: "Enabled",
      totalEnrolled: 184,
      activeEnrolled: 142,
      updatedBy: "Susmitha Damarla",
      updatedAt: "Jul 21, 2026",
      ownedBy: "Kevin Chen",
      agent: "Opportunity Progression Agent",
      mode: "Hybrid Suggested",
      lastTriggered: "Just now",
      successRate: 98,
      intelligentField: "Primary Decision Maker",
      targetScope: "East Sales Team",
      dataSources: ["Call transcripts", "Emails"],
      runTrigger: "Event-Based (Soft Rule)",
    },
    {
      id: "pol-1",
      policyName: "Opportunity Progression Policy",
      targetObject: "Opportunity",
      targetField: "Stage",
      evaluationEngine: "Agentic",
      status: "Enabled",
      totalEnrolled: 210,
      activeEnrolled: 188,
      updatedBy: "Kevin Chen",
      updatedAt: "Jul 20, 2026",
      ownedBy: "Kevin Chen",
      agent: "Opportunity Progression Agent",
      mode: "Auto Fix (>96%)",
      lastTriggered: "2 mins ago",
      successRate: 96,
      intelligentField: "Stage",
      targetScope: "East Sales Team",
      dataSources: ["Call transcripts", "Emails"],
      runTrigger: "Event-Based (Hard Rule)",
    },
    {
      id: "pol-2",
      policyName: "Duplicate Resolution",
      targetObject: "Account",
      targetField: "Champion",
      evaluationEngine: "Deterministic",
      status: "Enabled",
      totalEnrolled: 95,
      activeEnrolled: 76,
      updatedBy: "Alex Anderson",
      updatedAt: "Jul 19, 2026",
      ownedBy: "RevOps System",
      agent: "Duplicate Detection Agent",
      mode: "Approval Required",
      lastTriggered: "5 mins ago",
      successRate: 98,
      intelligentField: "Champion",
      targetScope: "Mid-Market Accounts",
      dataSources: ["Emails"],
      runTrigger: "Time-Based (Daily)",
    },
    {
      id: "pol-3",
      policyName: "Meeting Intelligence",
      targetObject: "Opportunity",
      targetField: "Close Date",
      evaluationEngine: "Agentic",
      status: "Enabled",
      totalEnrolled: 142,
      activeEnrolled: 118,
      updatedBy: "Mary Bell",
      updatedAt: "Jul 18, 2026",
      ownedBy: "Kevin Chen",
      agent: "Meeting Intelligence Agent",
      mode: "Recommend Only",
      lastTriggered: "12 mins ago",
      successRate: 94,
      intelligentField: "Close Date",
      targetScope: "West Sales Team",
      dataSources: ["Call transcripts", "Meeting transcripts"],
      runTrigger: "Time-Based (Weekly)",
    },
    {
      id: "pol-4",
      policyName: "Forecast Consistency",
      targetObject: "Opportunity",
      targetField: "Economic Buyer",
      evaluationEngine: "Agentic",
      status: "Needs Review",
      totalEnrolled: 160,
      activeEnrolled: 130,
      updatedBy: "AI Auto-Agent",
      updatedAt: "Jul 15, 2026",
      ownedBy: "Sales Manager Group",
      agent: "Forecast Consistency Agent",
      mode: "Manual Review",
      lastTriggered: "1 hour ago",
      successRate: 91,
      intelligentField: "Economic Buyer",
      targetScope: "Global Enterprises",
      dataSources: ["Call transcripts", "Emails", "Web research"],
      runTrigger: "Event-Based (Soft Rule)",
    },
  ]);

  const [recommendedPolicies, setRecommendedPolicies] = useState<RecommendedPolicy[]>([
    {
      id: "rec-pol-1",
      observed: "38% of Proposal opportunities frequently miss MEDDPICC Champion details.",
      recommendation:
        "Automatically trigger AE Slack & Email alerts if a deal rests in Proposal stage for 48 hours without a mapped Champion.",
      evidence:
        "Sourced from 143 historical deals. Deals flagged early with a Champion demonstrate a 42% higher Win Rate.",
      impact: "Estimated to reduce overall forecast risk by 12% by driving compliance.",
      confidence: 97,
    },
    {
      id: "rec-pol-2",
      observed: "Negotiation opportunities frequently miss Legal Contact details.",
      recommendation:
        "Automatically extract and populate corporate counsel contact information directly from email transcripts and mutual action plans.",
      evidence:
        "94% accuracy in extracting entities like 'General Counsel', 'Legal lead', or 'Contract Manager' across 80 past email threads.",
      impact: "Saves manual rep entry time and shortens redlines turnaround by 3 days.",
      confidence: 94,
    },
    {
      id: "rec-pol-3",
      observed: "Close Date changed more than 4 times in 132 active deals.",
      recommendation:
        "Establish a gating policy that blocks Close Date extensions past the current month without a written manager rationale note.",
      evidence:
        "132 deals had Close Dates modified on average 4.8 times without any update to the MEDDPICC 'Decision Criteria' fields.",
      impact: "Creates higher commit reliability and cleaner pipeline reporting.",
      confidence: 95,
    },
  ]);

  const handleTogglePolicyStatus = (id: string) => {
    setPolicies((prev) =>
      prev.map((p) => {
        if (p.id === id) {
          const newStatus = p.status === "Enabled" ? "Disabled" : "Enabled";
          toast.info(`Policy status updated`, {
            description: `"${p.policyName}" is now ${newStatus.toLowerCase()}.`,
          });
          return { ...p, status: newStatus };
        }
        return p;
      }),
    );
  };

  const handleAcceptRecommendedPolicy = (rec: RecommendedPolicy) => {
    // Remove from the continuous learning list
    setRecommendedPolicies((prev) => prev.filter((p) => p.id !== rec.id));
    // Open the creation flow with prefilled recommendation details
    openAcceptPolicyDrawer(rec);
  };

  const openCreatePolicyDrawer = () => {
    setPolicyForm({
      prompt:
        "Analyze recent call transcripts and email threads associated with this Opportunity to determine if a primary Decision Maker has been explicitly identified and their role confirmed.",
      policyName: "Decision Maker Required",
      scopeObject: "Opportunity",
      scopePipeline: "All",
      scopeTransition: "Proposal → Negotiation",
      detectionLogic: "",
      evidenceSources: {
        crm: true,
        transcripts: true,
        emails: true,
        calendar: true,
        salesloft: false,
      },
      confidenceThreshold: 95,
      autonomyLevel: "Approval Required",
      enforcementMode: "Soft Rule",
      intelligentFields: [
        {
          name: "Primary Decision Maker",
          enabled: true,
          prompt:
            "Analyze recent call transcripts and email threads associated with this Opportunity to determine if a primary Decision Maker has been explicitly identified and their role confirmed.",
        },
      ],
    });
    setPolicyEnabled(true);
    setEvaluationEngine("agentic");
    setPolicySeverity("High");
    setPolicyEnforcementLevel("soft");
    setPolicyAgentAutonomy("hybrid");
    setPolicyTargetObject("Opportunity");
    setPolicyTargetField("Decision Maker");
    setPolicyIsMandatory(true);
    setPolicyTriggerCondition("When Deal Stage changes to Proposal Sent");
    setPolicySources({
      emails: true,
      meetingTranscripts: true,
      callTranscripts: true,
      webResearch: false,
    });
    setPolicyScopeFilters([
      { field: "Team", operator: "is", value: "Enterprise" },
      { field: "Deal Type", operator: "is", value: "New Business" },
    ]);
    setIsPolicyDrawerOpen(true);
  };


  const openAcceptPolicyDrawer = (rec: RecommendedPolicy) => {
    setPolicyForm({
      prompt: rec.observed,
      policyName: rec.observed.split("frequently")[0].trim() + " Alert Policy",
      scopeObject: "Opportunity",
      scopePipeline: "All",
      scopeTransition: rec.observed.includes("Proposal")
        ? "Proposal → Negotiation"
        : "Negotiation → Closed Won",
      detectionLogic: rec.recommendation,
      evidenceSources: {
        crm: true,
        transcripts: true,
        emails: true,
        calendar: true,
        salesloft: true,
      },
      confidenceThreshold: rec.confidence,
      autonomyLevel: "Approval Required",
      enforcementMode: "Soft Rule",
      intelligentFields: [
        {
          name: "Primary Decision Maker",
          enabled: rec.observed.includes("Decision Maker"),
          prompt:
            "Identify the Primary Decision Maker based on customer conversations. Ignore internal employees and influencers.",
        },
        {
          name: "Champion",
          enabled: rec.observed.includes("Champion"),
          prompt: "Locate the Champion who actively sells on our behalf internally.",
        },
        {
          name: "Competitor",
          enabled: rec.observed.includes("Competitor"),
          prompt: "Extract competitors mentioned or being evaluated by the customer.",
        },
        {
          name: "Close Date",
          enabled: rec.observed.includes("Close Date"),
          prompt: "Infer target close date from mutual plan milestones and verbal agreements.",
        },
        {
          name: "Next Step",
          enabled: rec.observed.includes("Next Step"),
          prompt: "Capture next actions, ownership, and committed dates discussed.",
        },
        {
          name: "Economic Buyer",
          enabled: rec.observed.includes("Economic Buyer"),
          prompt: "Identify the individual with budget authority and signing power.",
        },
        {
          name: "Mutual Action Plan",
          enabled: rec.observed.includes("Mutual Action Plan"),
          prompt: "Extract mutual milestones, dates, and buyer commitments.",
        },
        {
          name: "Procurement Contact",
          enabled: rec.observed.includes("Procurement Contact"),
          prompt: "Locate procurement/legal team member contacts and roles.",
        },
      ],
      estimatedImpact: `Applies to ${Math.floor(rec.confidence * 1.5)} opportunities • Expected forecast improvement: 9% • Estimated auto-filled records: ${Math.floor(rec.confidence * 1.2)}`,
      conjunction: "AND",
      visualRules: [
        {
          field: rec.observed.includes("Proposal") ? "Stage" : "Close Date",
          operator: rec.observed.includes("Proposal") ? "changes to" : "is empty",
          value: rec.observed.includes("Proposal") ? "Negotiation" : "",
        },
      ],
      sourcesConfig: {
        crm: {
          priority: "Primary",
          lookback: 30,
          activityTypes: ["Audit logs", "Field updates"],
          inclusionRules: "Include all production records",
        },
        transcripts: {
          priority: "Primary",
          lookback: 60,
          activityTypes: ["Chorus/Gong", "Zoom transcripts"],
          inclusionRules: "Exclude internal syncs",
        },
        emails: {
          priority: "Secondary",
          lookback: 60,
          activityTypes: ["Inbound", "Outbound"],
          inclusionRules: "Exclude internal domains",
        },
        calendar: {
          priority: "Secondary",
          lookback: 30,
          activityTypes: ["Invites", "Organizer notes"],
          inclusionRules: "Include customer attendees",
        },
        salesloft: {
          priority: "Tertiary",
          lookback: 30,
          activityTypes: ["Tasks", "Cadence logs"],
          inclusionRules: "Include customer replies",
        },
      },
      exceptions: {
        enterpriseOver1M: false,
        strategicAccounts: false,
        renewals: false,
        specificTeams: "",
      },
      governance: {
        owner: "Kevin Chen",
        reviewFrequency: "Monthly",
        recipients: "revops-alerts@salesloft.com",
        expirationDate: "2026-12-31",
        auditLoggingEnabled: true,
      },
    });
    setCreationMethod("ai");
    setPolicyDrawerStep(2);
    setIsPolicyDrawerOpen(true);
  };

  const openDuplicatePolicyDrawer = (pol: PolicyItem) => {
    setPolicyForm({
      prompt: `Copy of ${pol.policyName}. Enforce similar criteria as managed by ${pol.agent}.`,
      policyName: `Copy of ${pol.policyName}`,
      scopeObject: "Opportunity",
      scopePipeline: "All",
      scopeTransition: pol.policyName.includes("Progression")
        ? "Proposal → Negotiation"
        : "Negotiation → Closed Won",
      detectionLogic: `AI checks whether core conditions required for ${pol.policyName} are met, referencing ${pol.agent} outputs.`,
      evidenceSources: {
        crm: true,
        transcripts: true,
        emails: true,
        calendar: true,
        salesloft: false,
      },
      confidenceThreshold: pol.successRate,
      autonomyLevel: pol.mode.includes("Auto")
        ? "Fully Autonomous"
        : pol.mode.includes("Approval")
          ? "Approval Required"
          : "Recommend Only",
      enforcementMode: "Soft Rule",
      intelligentFields: [
        {
          name: "Primary Decision Maker",
          enabled: true,
          prompt:
            "Identify the Primary Decision Maker based on customer conversations. Ignore internal employees and influencers.",
        },
        {
          name: "Champion",
          enabled: false,
          prompt: "Locate the Champion who actively sells on our behalf internally.",
        },
        {
          name: "Competitor",
          enabled: false,
          prompt: "Extract competitors mentioned or being evaluated by the customer.",
        },
        {
          name: "Close Date",
          enabled: false,
          prompt: "Infer target close date from mutual plan milestones and verbal agreements.",
        },
        {
          name: "Next Step",
          enabled: false,
          prompt: "Capture next actions, ownership, and committed dates discussed.",
        },
        {
          name: "Economic Buyer",
          enabled: false,
          prompt: "Identify the individual with budget authority and signing power.",
        },
        {
          name: "Mutual Action Plan",
          enabled: false,
          prompt: "Extract mutual milestones, dates, and buyer commitments.",
        },
        {
          name: "Procurement Contact",
          enabled: false,
          prompt: "Locate procurement/legal team member contacts and roles.",
        },
      ],
      estimatedImpact:
        "Applies to 85 opportunities • Expected forecast improvement: 4% • Estimated auto-filled records: 64",
      conjunction: "AND",
      visualRules: [{ field: "Stage", operator: "changes to", value: "Negotiation" }],
      sourcesConfig: {
        crm: {
          priority: "Primary",
          lookback: 30,
          activityTypes: ["Audit logs", "Field updates"],
          inclusionRules: "Include all production records",
        },
        transcripts: {
          priority: "Primary",
          lookback: 60,
          activityTypes: ["Chorus/Gong", "Zoom transcripts"],
          inclusionRules: "Exclude internal syncs",
        },
        emails: {
          priority: "Secondary",
          lookback: 60,
          activityTypes: ["Inbound", "Outbound"],
          inclusionRules: "Exclude internal domains",
        },
        calendar: {
          priority: "Secondary",
          lookback: 30,
          activityTypes: ["Invites", "Organizer notes"],
          inclusionRules: "Include customer attendees",
        },
        salesloft: {
          priority: "Tertiary",
          lookback: 30,
          activityTypes: ["Tasks", "Cadence logs"],
          inclusionRules: "Include customer replies",
        },
      },
      exceptions: {
        enterpriseOver1M: true,
        strategicAccounts: true,
        renewals: false,
        specificTeams: "",
      },
      governance: {
        owner: "Kevin Chen",
        reviewFrequency: "Quarterly",
        recipients: "revops-alerts@salesloft.com",
        expirationDate: "2026-12-31",
        auditLoggingEnabled: true,
      },
    });
    setCreationMethod("manual");
    setPolicyDrawerStep(2);
    setIsPolicyDrawerOpen(true);
  };

  const handleGeneratePolicy = () => {
    setIsGeneratingPolicy(true);
    setTimeout(() => {
      setIsGeneratingPolicy(false);
      setPolicyForm((prev) => ({
        ...prev,
        policyName: prev.prompt
          ? prev.prompt.length > 50
            ? prev.prompt.slice(0, 47) + "..."
            : prev.prompt
          : "Primary Decision Maker Required Before Negotiation",
        detectionLogic:
          prev.prompt ||
          "AI checks whether Primary Decision Maker field is empty OR AI cannot confidently infer the Primary Decision Maker from unstructured data.",
        scopeTransition: prev.prompt.toLowerCase().includes("proposal")
          ? "Proposal → Negotiation"
          : "Proposal → Negotiation",
        estimatedImpact:
          "Applies to 142 opportunities • Expected forecast improvement: 7% • Estimated auto-filled records: 98",
      }));
      setPolicyDrawerStep(2);
    }, 1500);
  };

  const handleSavePolicy = (enableImmediately = false) => {
    const selectedFieldObj = policyForm.intelligentFields.find(f => f.enabled);
    const selectedFieldName = selectedFieldObj ? selectedFieldObj.name : "Close Date";

    const autonomyModeStr =
      agentAutonomyType === "HYBRID"
        ? "Hybrid Suggested"
        : agentAutonomyType === "SUGGEST_ONLY"
          ? "Suggest Only"
          : "Auto-Update Always";

    const triggerModeStr =
      agentRunFrequency === "TIME_BASED"
        ? `Time-Based (${updateFrequency})`
        : agentRunFrequency === "MANUAL_RUN"
          ? "Manual Run"
          : `Event-Based (${ruleEnforcement === "HARD_RULE" ? "Hard Rule" : "Soft Rule"})`;

    const newPolicy: PolicyItem = {
      id: `pol-${Date.now()}`,
      policyName: policyForm.policyName || "Custom AI Governance Rule",
      ownedBy: "Kevin Chen",
      agent: "Opportunity Progression Agent",
      mode: autonomyModeStr,
      lastTriggered: "Just created",
      successRate: 98,
      status: enableImmediately ? "Enabled" : "Disabled",
      intelligentField: selectedFieldName,
      targetScope: scopeTarget,
      dataSources: isIntelligentField ? selectedSources : [],
      runTrigger: triggerModeStr,
    };

    setPolicies((prev) => [newPolicy, ...prev]);

    const newEvent: AuditEvent = {
      id: `evt-${Date.now()}`,
      timestamp: new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }),
      actor: "Kevin Chen",
      isAi: false,
      action: `Created Policy: "${newPolicy.policyName}" (${newPolicy.status})`,
      source: "Manual Action",
      outcome: "Manual Update",
    };
    setEvents((prev) => [newEvent, ...prev]);

    setIsPolicyDrawerOpen(false);
    toast.success(enableImmediately ? "Policy Activated & Enabled" : "Policy Saved as Draft", {
      description: `"${newPolicy.policyName}" has been successfully added.`,
      duration: 4000,
    });
  };

  const handleSaveRuleBuilderPolicy = () => {
    const newPolicy: PolicyItem = {
      id: `pol-rb-${Date.now()}`,
      policyName: `Auto-Resolve ${selectedIntelligentField} (${scopeTarget})`,
      ownedBy: "Kevin Chen",
      agent: "Forecast Consistency Agent",
      mode:
        agentAutonomy === "hybrid"
          ? "Hybrid (Auto >90%)"
          : agentAutonomy === "auto"
            ? "Fully Autonomous"
            : agentAutonomy === "on-demand"
              ? "On-Demand Only"
              : "Recommend Only",
      lastTriggered: "Just created",
      successRate: 98,
      status: "Enabled",
    };

    setPolicies((prev) => [newPolicy, ...prev]);

    const newEvent: AuditEvent = {
      id: `evt-rb-${Date.now()}`,
      timestamp: new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }),
      actor: "Kevin Chen",
      isAi: false,
      action: `Created Rule Builder Policy: "Auto-Resolve ${selectedIntelligentField} (${scopeTarget})"`,
      source: "Rule Builder Modal",
      outcome: "Manual Update",
    };
    setEvents((prev) => [newEvent, ...prev]);

    setIsRuleBuilderModalOpen(false);
    setIsInsightsBannerDismissed(true);

    toast.success("Policy Configured & Activated", {
      description: `The AI agent is now actively updating ${selectedIntelligentField} for the ${scopeTarget} based on email and meeting transcript sources.`,
      duration: 5000,
    });
  };

  const handleRejectDecision = (id: string) => {
    setDecisions((prev) => prev.filter((d) => d.id !== id));
    toast.error("AI Recommendation Dismissed", {
      description: "Feedback logged. AI agent will recalibrate metrics.",
      duration: 3000,
    });
  };

  const handleApproveDecision = (id: string, text: string) => {
    setDecisions((prev) => prev.filter((d) => d.id !== id));
    toast.success("AI Recommendation Approved", {
      description: `Action initiated: ${text.slice(0, 60)}...`,
      duration: 3500,
    });
  };

  // Mock records data for Heatmap cell clicks
  const getHeatmapDrilldown = (stage: string, category: string): DrilldownRecord[] => {
    return [
      {
        id: "hm-d1",
        name: `${stage} Deal A`,
        field: category,
        currentValue: "Stale",
        suggestedValue: "Update",
        confidence: 95,
        evidence: "Log",
        source: "System",
        reason: "Identified anomaly by Opportunity Progression Agent",
      },
      {
        id: "hm-d2",
        name: `${stage} Deal B`,
        field: category,
        currentValue: "Missing",
        suggestedValue: "Update",
        confidence: 92,
        evidence: "Log",
        source: "System",
        reason: "Stale data or missing validation check",
      },
    ];
  };

  const handleApproveRecord = (cardId: string, recordId: string) => {
    // Remove record from health card list
    setHealthCards((prev) =>
      prev.map((c) => {
        if (c.id === cardId) {
          const updated = c.affected.filter((r) => r.id !== recordId);
          return { ...c, affected: updated, count: c.count - 1 };
        }
        return c;
      }),
    );

    // Find details
    const currentCard = healthCards.find((c) => c.id === cardId);
    const currentRec = currentCard?.affected.find((r) => r.id === recordId);

    if (currentRec) {
      // Add event log
      const newEvent: AuditEvent = {
        id: `evt-${Date.now()}`,
        timestamp: new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }),
        actor: "Kevin Chen",
        isAi: false,
        action: `Approved ${currentRec.field} update for ${currentRec.name} to '${currentRec.suggestedValue}'`,
        source: currentRec.source,
        outcome: "Approved",
      };
      setEvents((prev) => [newEvent, ...prev]);
    }

    toast.success("AI Recommendation Approved", {
      description: "CRM field updating in background.",
    });
  };

  const handleRejectRecord = (cardId: string, recordId: string) => {
    setHealthCards((prev) =>
      prev.map((c) => {
        if (c.id === cardId) {
          const updated = c.affected.filter((r) => r.id !== recordId);
          return { ...c, affected: updated, count: c.count - 1 };
        }
        return c;
      }),
    );

    const currentCard = healthCards.find((c) => c.id === cardId);
    const currentRec = currentCard?.affected.find((r) => r.id === recordId);

    if (currentRec) {
      const newEvent: AuditEvent = {
        id: `evt-${Date.now()}`,
        timestamp: new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }),
        actor: "Kevin Chen",
        isAi: false,
        action: `Rejected ${currentRec.field} recommendation for ${currentRec.name}`,
        source: "Manual Update",
        outcome: "Rejected",
      };
      setEvents((prev) => [newEvent, ...prev]);
    }

    toast.info("AI Recommendation Rejected", {
      description: "Anomaly dismissed and logged.",
    });
  };

  // Bulk Actions
  const toggleSelectRecord = (id: string) => {
    setSelectedRecords((prev) =>
      prev.includes(id) ? prev.filter((r) => r !== id) : [...prev, id],
    );
  };

  const toggleSelectAll = (cardId: string) => {
    const card = healthCards.find((c) => c.id === cardId);
    if (!card) return;
    const allIds = card.affected.map((r) => r.id);
    if (selectedRecords.length === allIds.length) {
      setSelectedRecords([]);
    } else {
      setSelectedRecords(allIds);
    }
  };

  const handleBulkApprove = (cardId: string) => {
    if (selectedRecords.length === 0) return;

    setHealthCards((prev) =>
      prev.map((c) => {
        if (c.id === cardId) {
          const updated = c.affected.filter((r) => !selectedRecords.includes(r.id));
          return { ...c, affected: updated, count: c.count - selectedRecords.length };
        }
        return c;
      }),
    );

    const newEvent: AuditEvent = {
      id: `evt-${Date.now()}`,
      timestamp: new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }),
      actor: "Kevin Chen",
      isAi: false,
      action: `Bulk approved ${selectedRecords.length} recommendations`,
      source: "Bulk Action Panel",
      outcome: "Approved",
    };
    setEvents((prev) => [newEvent, ...prev]);
    setSelectedRecords([]);
    toast.success(`Bulk approved ${selectedRecords.length} records successfully.`);
  };

  const handleBulkReject = (cardId: string) => {
    if (selectedRecords.length === 0) return;

    setHealthCards((prev) =>
      prev.map((c) => {
        if (c.id === cardId) {
          const updated = c.affected.filter((r) => !selectedRecords.includes(r.id));
          return { ...c, affected: updated, count: c.count - selectedRecords.length };
        }
        return c;
      }),
    );

    const newEvent: AuditEvent = {
      id: `evt-${Date.now()}`,
      timestamp: new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }),
      actor: "Kevin Chen",
      isAi: false,
      action: `Bulk rejected ${selectedRecords.length} recommendations`,
      source: "Bulk Action Panel",
      outcome: "Rejected",
    };
    setEvents((prev) => [newEvent, ...prev]);
    setSelectedRecords([]);
    toast.info(`Bulk dismissed ${selectedRecords.length} records.`);
  };

  const activeCardDetails = healthCards.find((c) => c.id === selectedHealthCard) ?? null;

  return (
    <div className="flex-1 flex flex-col min-w-0 bg-slate-50 text-slate-900 font-sans pb-12">
      {/* Page Header */}
      {!hideHeader && (
        <div className="sticky top-0 z-10 flex h-14 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-6 shadow-sm">
          <div className="flex items-center gap-3">
            <Shield className="h-5 w-5 text-emerald-600" />
            <h1 className="text-base font-bold text-slate-800 tracking-tight">
              Data Quality Control Center
            </h1>
          </div>

          {/* Global Action Status */}
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-bold text-slate-500 border border-slate-200">
              ● Global Admin Mode
            </span>
          </div>
        </div>
      )}

      {/* Sub Header / Tabs & Filters Row */}
      {!hideHeader && !showOnlyDataHealth && (
        <div className="border-b border-slate-200 bg-white px-6 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 shadow-xs">
          {/* Navigation tabs with modern segmented control design */}
          <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200/80 gap-1.5 shadow-xs">
            <button
              onClick={() => setActiveTab("overview")}
              className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-all duration-200 cursor-pointer ${
                activeTab === "overview"
                  ? "bg-white text-indigo-700 shadow-sm border border-slate-200/50"
                  : "text-slate-500 hover:text-slate-800 hover:bg-slate-50/50"
              }`}
            >
              Overview
            </button>
            <button
              onClick={() => setActiveTab("policies")}
              className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-all duration-200 cursor-pointer ${
                activeTab === "policies"
                  ? "bg-white text-indigo-700 shadow-sm border border-slate-200/50"
                  : "text-slate-500 hover:text-slate-800 hover:bg-slate-50/50"
              }`}
            >
              Policies
            </button>
            <button
              onClick={() => setActiveTab("event-logs")}
              className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-all duration-200 cursor-pointer ${
                activeTab === "event-logs"
                  ? "bg-white text-indigo-700 shadow-sm border border-slate-200/50"
                  : "text-slate-500 hover:text-slate-800 hover:bg-slate-50/50"
              }`}
            >
              Event Logs
            </button>
          </div>

          {/* Global actions / Filters aligned side-by-side below tabs */}
          <div className="flex items-center gap-2 self-end sm:self-auto">
            {/* Timeframe dropdown */}
            <select
              className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 transition outline-none focus:ring-1 focus:ring-indigo-400 cursor-pointer shadow-xs"
              defaultValue="this-week"
            >
              <option value="this-week">⏱ Timeframe: This Week</option>
              <option value="this-month">⏱ Timeframe: This Month</option>
              <option value="last-quarter">⏱ Timeframe: Last Quarter</option>
              <option value="all-time">⏱ Timeframe: All Time</option>
            </select>
            <button className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 transition shadow-xs">
              <Filter className="h-3.5 w-3.5" /> Filters
            </button>
          </div>
        </div>
      )}

      {(activeTab === "overview" || showOnlyDataHealth) && (
        <div className={`space-y-6 animate-fade-in ${showOnlyDataHealth ? "p-2 max-w-full" : "p-6 max-w-7xl mx-auto w-full"}`}>
          {/* Section 1 - AI Command Center (Hero) */}
          {!showOnlyDataHealth && (
            <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-900 via-slate-850 to-slate-950 py-5 px-6 text-white shadow-md">
              <div className="absolute right-0 top-0 -mr-16 -mt-16 h-64 w-64 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />
              <div className="absolute left-1/3 bottom-0 -mb-20 h-48 w-48 rounded-full bg-indigo-500/10 blur-3xl pointer-events-none" />

              <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="space-y-1.5 text-left">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-medium text-emerald-400 border border-emerald-500/30">
                      <Bot className="h-3 w-3" /> Autonomous Monitoring Active
                    </span>
                  </div>
                  <h2 className="text-xl font-bold tracking-tight">
                    Hello Kevin, you have 45 data quality issues requiring attention today.
                  </h2>
                  <p className="text-xs text-slate-400 max-w-xl flex items-center gap-2 flex-wrap">
                    <span>
                      Your AI Agents have automatically updated{" "}
                      <button
                        onClick={() => {
                          setActiveTab("event-logs");
                        }}
                        className="font-bold text-sky-400 underline underline-offset-2 hover:text-sky-300 transition cursor-pointer"
                      >
                        112 fields
                      </button>{" "}
                      this week.
                    </span>
                    <button
                      onClick={() => {
                        setActiveTab("event-logs");
                      }}
                      className="inline-flex items-center gap-1 text-sky-400/80 hover:text-sky-300 text-[10px] font-semibold border border-sky-500/30 rounded px-1.5 py-0.5 hover:bg-sky-500/10 transition cursor-pointer"
                    >
                      <ArrowRight className="h-2.5 w-2.5" /> View Event Log
                    </button>
                  </p>
                </div>

                {/* CTAs */}
                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  <button
                    onClick={() => setActiveTab("policies")}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold text-xs px-3.5 py-2 transition active:scale-95"
                  >
                    <Settings2 className="h-3.5 w-3.5" /> Configure Policies
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* AI Insights Banner */}
          {!isInsightsBannerDismissed && !showOnlyDataHealth && (
            <div className="relative rounded-xl border border-violet-200 bg-violet-50/70 px-5 py-4 shadow-sm transition-all duration-350">
              <div className="flex items-start gap-3">
                <span className="text-lg shrink-0 pt-0.5" role="img" aria-label="lightbulb">
                  💡
                </span>
                <div className="text-xs text-violet-950 leading-relaxed font-semibold">
                  <span className="font-extrabold text-violet-950">
                    AI Insight - 1. Stale close dates detected:{" "}
                  </span>
                  <span className="text-violet-900/85">
                    23% of Close Dates in the East Sales Team are in the past, inflating Q3 forecast
                    risk by $32M. The agent can automatically resolve this by fetching anticipated
                    dates from meeting/call transcripts, and emails.
                  </span>
                  <span className="inline-flex items-center gap-2.5 ml-2.5">
                    <button
                      onClick={openCreatePolicyDrawer}
                      className="font-extrabold text-violet-600 hover:text-violet-850 underline underline-offset-2 hover:no-underline transition cursor-pointer text-xs"
                    >
                      Create Policy
                    </button>
                    <span className="text-violet-300">|</span>
                    <button
                      onClick={() => setIsInsightsBannerDismissed(true)}
                      className="font-extrabold text-violet-600 hover:text-violet-850 underline underline-offset-2 hover:no-underline transition cursor-pointer text-xs"
                    >
                      Dismiss
                    </button>
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Combined Section 2 & 3 - Data Health & Issue Details */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-6 text-left">
            {/* Part A: Data Health Overview */}
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                  <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
                    Data Health
                  </h3>
                  <p className="text-xs text-slate-500">
                    Categories sorted by urgency and active data quality anomalies.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {/* Card 1: High Priority Data Issues */}
                <div
                  onClick={() => {
                    setSelectedHealthCard("hc-high");
                    setActiveConfidenceFilter("all");
                    setActiveIssueTypeFilter("all");
                    toast.info("Showing High Priority Issues workspace");
                  }}
                  className={`p-4 rounded-xl border flex flex-col justify-between hover:border-indigo-300 hover:shadow-xs transition duration-200 cursor-pointer group ${
                    selectedHealthCard === "hc-high"
                      ? "border-indigo-600 bg-indigo-50/10 ring-2 ring-indigo-600/15 shadow-2xs"
                      : "border-slate-200 bg-white shadow-2xs"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-1">
                      <span className="inline-block text-[9px] font-extrabold text-red-650 bg-red-50 border border-red-100 px-1.5 py-0.5 rounded uppercase">
                        Critical
                      </span>
                      <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-wider">
                        High Priority Issues
                      </h4>
                    </div>
                    <span className="text-2xl font-black text-slate-900 tracking-tight leading-none">
                      30
                    </span>
                  </div>
                  <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3">
                    <span className="text-[10px] text-slate-400 font-semibold truncate max-w-[150px] sm:max-w-[100px] md:max-w-[140px] lg:max-w-[180px]">
                      Close Date, Stage, & Econ Buyer gaps
                    </span>
                    <span className="text-[10px] font-bold text-indigo-600 group-hover:translate-x-0.5 transition-transform flex items-center gap-0.5">
                      Fix Now →
                    </span>
                  </div>
                </div>

                {/* Card 2: Medium Priority Data Issues */}
                <div
                  onClick={() => {
                    setSelectedHealthCard("hc-medium");
                    toast.info("Showing Medium Priority Issues workspace");
                  }}
                  className={`p-4 rounded-xl border flex flex-col justify-between hover:border-indigo-300 hover:shadow-xs transition duration-200 cursor-pointer group ${
                    selectedHealthCard === "hc-medium"
                      ? "border-indigo-600 bg-indigo-50/10 ring-2 ring-indigo-600/15 shadow-2xs"
                      : "border-slate-200 bg-white shadow-2xs"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-1">
                      <span className="inline-block text-[9px] font-extrabold text-orange-650 bg-orange-50 border border-orange-100 px-1.5 py-0.5 rounded uppercase">
                        Med
                      </span>
                      <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-wider">
                        Medium Priority Issues
                      </h4>
                    </div>
                    <span className="text-2xl font-black text-slate-900 tracking-tight leading-none">
                      5
                    </span>
                  </div>
                  <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3">
                    <span className="text-[10px] text-slate-400 font-semibold truncate max-w-[150px] sm:max-w-[100px] md:max-w-[140px] lg:max-w-[180px]">
                      Redundant accounts & duplicates
                    </span>
                    <span className="text-[10px] font-bold text-indigo-600 group-hover:translate-x-0.5 transition-transform flex items-center gap-0.5">
                      Fix Now →
                    </span>
                  </div>
                </div>

                {/* Card 3: Low Priority Data Issues */}
                <div
                  onClick={() => {
                    setSelectedHealthCard("hc-low");
                    toast.info("Showing Low Priority Issues workspace");
                  }}
                  className={`p-4 rounded-xl border flex flex-col justify-between hover:border-indigo-300 hover:shadow-xs transition duration-200 cursor-pointer group ${
                    selectedHealthCard === "hc-low"
                      ? "border-indigo-600 bg-indigo-50/10 ring-2 ring-indigo-600/15 shadow-2xs"
                      : "border-slate-200 bg-white shadow-2xs"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-1">
                      <span className="inline-block text-[9px] font-extrabold text-slate-655 bg-slate-50 border border-slate-200 px-1.5 py-0.5 rounded uppercase">
                        Low
                      </span>
                      <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-wider">
                        Low Priority Issues
                      </h4>
                    </div>
                    <span className="text-2xl font-black text-slate-900 tracking-tight leading-none">
                      10
                    </span>
                  </div>
                  <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3">
                    <span className="text-[10px] text-slate-400 font-semibold truncate max-w-[150px] sm:max-w-[100px] md:max-w-[140px] lg:max-w-[180px]">
                      Outdated next step & inactive reps
                    </span>
                    <span className="text-[10px] font-bold text-indigo-600 group-hover:translate-x-0.5 transition-transform flex items-center gap-0.5">
                      Fix Now →
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Subtle Separator */}
            <hr className="border-slate-100 my-4" />

            {/* Part B - AI Review Queue / Issue Details (In same card) */}
            <div id="recommended-actions" className="space-y-6">
              {/* Table Header and Tabs */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-100 pb-3">
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => setActiveTableTab("needs-approval")}
                    className={`pb-3 text-xs font-bold uppercase tracking-wider border-b-2 px-1 transition-all ${
                      activeTableTab === "needs-approval"
                        ? "border-indigo-600 text-indigo-700 font-extrabold"
                        : "border-transparent text-slate-400 hover:text-slate-650"
                    }`}
                  >
                    Needs Approval (AI Fixes)
                  </button>
                  <button
                    onClick={() => setActiveTableTab("needs-ae")}
                    className={`pb-3 text-xs font-bold uppercase tracking-wider border-b-2 px-1 transition-all ${
                      activeTableTab === "needs-ae"
                        ? "border-indigo-600 text-indigo-700 font-extrabold"
                        : "border-transparent text-slate-400 hover:text-slate-650"
                    }`}
                  >
                    Need Data from AE
                  </button>
                </div>

                <div className="flex items-center gap-2.5 shrink-0 flex-wrap justify-end">
                  {/* Confidence filter dropdown - Needs Approval only */}
                  {activeTableTab === "needs-approval" && (
                    <div className="flex items-center gap-1.5 text-xs">
                      <span className="font-bold text-slate-500 uppercase text-[9px] tracking-tight">
                        Confidence:
                      </span>
                      <select
                        value={activeConfidenceFilter}
                        onChange={(e) =>
                          setActiveConfidenceFilter(
                            e.target.value as "all" | "high" | "medium" | "low",
                          )
                        }
                        className="rounded-lg border border-slate-200 bg-white font-semibold text-slate-700 text-xs px-2.5 py-1.5 outline-none focus:ring-1 focus:ring-indigo-500"
                      >
                        <option value="all">All Confidence</option>
                        <option value="high">High (&gt;90%)</option>
                        <option value="medium">Medium (80%-90%)</option>
                        <option value="low">Low (&lt;80%)</option>
                      </select>
                    </div>
                  )}

                  {/* Issue Type filter - Needs Approval */}
                  {activeTableTab === "needs-approval" && (
                    <div className="flex items-center gap-1.5 text-xs">
                      <span className="font-bold text-slate-500 uppercase text-[9px] tracking-tight">
                        Issue Type:
                      </span>
                      <select
                        value={activeIssueTypeFilter}
                        onChange={(e) =>
                          setActiveIssueTypeFilter(
                            e.target.value as "all" | "close-date" | "competitor" | "stage",
                          )
                        }
                        className="rounded-lg border border-slate-200 bg-white font-semibold text-slate-700 text-xs px-2.5 py-1.5 outline-none focus:ring-1 focus:ring-indigo-500"
                      >
                        <option value="all">All Types</option>
                        <option value="close-date">Close Date</option>
                        <option value="competitor">Competitor</option>
                        <option value="stage">Stage</option>
                      </select>
                    </div>
                  )}

                  {/* Issue Type filter - Needs AE */}
                  {activeTableTab === "needs-ae" && (
                    <div className="flex items-center gap-1.5 text-xs">
                      <span className="font-bold text-slate-500 uppercase text-[9px] tracking-tight">
                        Issue Type:
                      </span>
                      <select
                        value={activeAeIssueTypeFilter}
                        onChange={(e) =>
                          setActiveAeIssueTypeFilter(
                            e.target.value as "all" | "economic-buyer" | "next-step",
                          )
                        }
                        className="rounded-lg border border-slate-200 bg-white font-semibold text-slate-700 text-xs px-2.5 py-1.5 outline-none focus:ring-1 focus:ring-indigo-500"
                      >
                        <option value="all">All Types</option>
                        <option value="economic-buyer">Economic Buyer</option>
                        <option value="next-step">Next Step Date</option>
                      </select>
                    </div>
                  )}

                  {activeTableTab === "needs-approval" && (
                    <button
                      onClick={() => {
                        if (selectedTableRows.length === 0) {
                          toast.warning("Please select at least one row to approve.");
                        } else {
                          toast.success(
                            `Successfully approved ${selectedTableRows.length} suggestions in bulk!`,
                          );
                          setActiveTableIssues((prev) =>
                            prev.filter((id) => !selectedTableRows.includes(id)),
                          );
                          setSelectedTableRows([]);
                        }
                      }}
                      className="rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs px-3.5 py-2 shadow-sm transition active:scale-95 cursor-pointer"
                    >
                      Bulk Approve ({selectedTableRows.length} Selected)
                    </button>
                  )}

                  {activeTableTab === "needs-ae" && (
                    <button
                      onClick={() => {
                        if (selectedTableRows.length === 0) {
                          toast.warning("Please select at least one row to nudge.");
                        } else {
                          toast.success(`Nudged ${selectedTableRows.length} AEs on Slack!`);
                          setActiveAeIssues((prev) =>
                            prev.filter((id) => !selectedTableRows.includes(id)),
                          );
                          setSelectedTableRows([]);
                        }
                      }}
                      className="rounded-lg bg-violet-600 hover:bg-violet-500 text-white font-bold text-xs px-3.5 py-2 shadow-sm transition active:scale-95 cursor-pointer flex items-center gap-1.5"
                    >
                      <Send className="h-3 w-3" />
                      Nudge AEs on Slack ({selectedTableRows.length} Selected)
                    </button>
                  )}
                </div>
              </div>

              {/* Active 'Needs Approval' Tab */}
              {activeTableTab === "needs-approval" && (
                <div className="space-y-4">
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate-200 text-slate-400 font-bold uppercase tracking-wider text-[10px] bg-slate-50/50">
                          <th className="py-3 px-3 w-10 text-center">
                            <input
                              type="checkbox"
                              checked={selectedTableRows.length === 3}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setSelectedTableRows([
                                    "acme-close-date",
                                    "atlas-competitor",
                                    "globex-stage",
                                  ]);
                                } else {
                                  setSelectedTableRows([]);
                                }
                              }}
                              className="rounded border-slate-300 focus:ring-indigo-500 h-3.5 w-3.5"
                            />
                          </th>
                          <th className="py-3 px-4 font-black">Deal Name</th>
                          <th className="py-3 px-4 font-black">Field to Update</th>
                          <th className="py-3 px-4 font-black">Current Value</th>
                          <th className="py-3 px-4 font-black">Proposed Fix (Editable)</th>
                          <th className="py-3 px-4 font-black">Suggestion Source</th>
                          <th className="py-3 px-4 font-black">Confidence</th>
                          <th className="py-3 px-4 text-right font-black">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-medium">
                        {/* Row 1: Acme Corp Expansion (High, 94%) */}
                        {activeTableIssues.includes("acme-close-date") &&
                          (activeConfidenceFilter === "all" || activeConfidenceFilter === "high") &&
                          (activeIssueTypeFilter === "all" ||
                            activeIssueTypeFilter === "close-date") && (
                            <tr className="hover:bg-slate-50/50 transition">
                              <td className="py-3 px-3 text-center">
                                <input
                                  type="checkbox"
                                  checked={selectedTableRows.includes("acme-close-date")}
                                  onChange={() => toggleRowSelect("acme-close-date")}
                                  className="rounded border-slate-300 focus:ring-indigo-500 h-3.5 w-3.5"
                                />
                              </td>
                              <td className="py-3 px-4">
                                <span className="font-extrabold text-slate-800">
                                  Acme Corp Expansion
                                </span>
                              </td>
                              <td className="py-3 px-4 font-semibold text-slate-500">Close Date</td>
                              <td className="py-3 px-4 text-slate-400 line-through">
                                June 30, 2026
                              </td>
                              <td className="py-3 px-4">
                                <div className="flex items-center gap-1.5">
                                  <Sparkles className="h-3.5 w-3.5 text-violet-600 shrink-0" />
                                  <input
                                    type="text"
                                    value={acmeCloseDate}
                                    onChange={(e) => setAcmeCloseDate(e.target.value)}
                                    className="border border-slate-200 bg-white rounded px-2 py-1 font-extrabold text-slate-800 text-xs w-32 focus:outline-none focus:ring-1 focus:ring-violet-400 focus:border-violet-400 hover:border-slate-300 transition"
                                  />
                                </div>
                              </td>
                              <td className="py-3 px-4 relative">
                                <div
                                  onMouseEnter={() => setHoveredSourceRow("acme-close-date")}
                                  onMouseLeave={() => setHoveredSourceRow(null)}
                                  className="text-slate-600 max-w-xs truncate cursor-help border-b border-dashed border-slate-200 pb-0.5 inline-block"
                                >
                                  <span className="font-semibold">Email:</span>{" "}
                                  <span className="italic text-slate-500">
                                    "We won't have budget approval..."
                                  </span>
                                </div>
                                {hoveredSourceRow === "acme-close-date" && (
                                  <div className="absolute z-50 bg-slate-900 text-slate-100 rounded-lg shadow-xl p-3 max-w-sm w-72 text-left space-y-2 border border-slate-700 -mt-20 left-4 pointer-events-auto">
                                    <p className="text-[11px] leading-relaxed text-slate-200">
                                      <strong>Email:</strong> "We won't have budget approval until
                                      our Q3 cycle begins in September."
                                    </p>
                                    <div className="flex justify-between items-center pt-1.5 border-t border-slate-800 text-[10px]">
                                      <span className="text-slate-400 font-bold uppercase tracking-wider">
                                        Activity Log
                                      </span>
                                      <a
                                        href="/"
                                        onClick={(e) => {
                                          e.preventDefault();
                                          toast.success(
                                            "Redirecting and highlighting email in Acme Corp Expansion activity history.",
                                          );
                                        }}
                                        className="text-indigo-400 hover:text-indigo-300 font-extrabold flex items-center gap-0.5 underline cursor-pointer"
                                      >
                                        View Email <ExternalLink className="h-2.5 w-2.5 inline" />
                                      </a>
                                    </div>
                                  </div>
                                )}
                              </td>
                              <td className="py-3 px-4">
                                <span className="bg-emerald-50 text-emerald-700 border border-emerald-100 text-[10px] px-2 py-0.5 rounded font-extrabold">
                                  94%
                                </span>
                              </td>
                              <td className="py-3 px-4 text-right">
                                <div className="flex justify-end gap-1.5">
                                  <button
                                    onClick={() => setFeedbackModalRow("acme-close-date")}
                                    className="rounded border border-slate-200 bg-white hover:bg-slate-50 font-bold text-[10px] px-2.5 py-1 text-slate-655"
                                  >
                                    Reject
                                  </button>
                                  <button
                                    onClick={() => {
                                      toast.success(
                                        `Approved Close Date sync: ${adminUpdates["acme-close-date"] || acmeCloseDate}`,
                                      );
                                      setActiveTableIssues((prev) =>
                                        prev.filter((id) => id !== "acme-close-date"),
                                      );
                                      setSelectedTableRows((prev) =>
                                        prev.filter((id) => id !== "acme-close-date"),
                                      );
                                    }}
                                    className="rounded bg-slate-900 hover:bg-slate-800 text-white font-bold text-[10px] px-3 py-1 shadow-sm"
                                  >
                                    Accept
                                  </button>
                                </div>
                              </td>
                            </tr>
                          )}

                        {/* Row 2: Atlas Software (Medium, 88%) */}
                        {activeTableIssues.includes("atlas-competitor") &&
                          (activeConfidenceFilter === "all" ||
                            activeConfidenceFilter === "medium") &&
                          (activeIssueTypeFilter === "all" ||
                            activeIssueTypeFilter === "competitor") && (
                            <tr className="hover:bg-slate-50/50 transition">
                              <td className="py-3 px-3 text-center">
                                <input
                                  type="checkbox"
                                  checked={selectedTableRows.includes("atlas-competitor")}
                                  onChange={() => toggleRowSelect("atlas-competitor")}
                                  className="rounded border-slate-300 focus:ring-indigo-500 h-3.5 w-3.5"
                                />
                              </td>
                              <td className="py-3 px-4">
                                <span className="font-extrabold text-slate-800">
                                  Atlas Software
                                </span>
                              </td>
                              <td className="py-3 px-4 font-semibold text-slate-500">Competitor</td>
                              <td className="py-3 px-4 text-slate-400">--</td>
                              <td className="py-3 px-4">
                                <div className="flex items-center gap-1.5">
                                  <Sparkles className="h-3.5 w-3.5 text-violet-600 shrink-0" />
                                  <input
                                    type="text"
                                    value={editableCompetitor}
                                    onChange={(e) => setEditableCompetitor(e.target.value)}
                                    className="border border-slate-200 bg-white rounded px-2 py-1 font-extrabold text-slate-800 text-xs w-32 focus:outline-none focus:ring-1 focus:ring-violet-400 focus:border-violet-400 hover:border-slate-300 transition"
                                  />
                                </div>
                              </td>
                              <td className="py-3 px-4 relative">
                                <div
                                  onMouseEnter={() => setHoveredSourceRow("atlas-competitor")}
                                  onMouseLeave={() => setHoveredSourceRow(null)}
                                  className="text-slate-600 max-w-xs truncate cursor-help border-b border-dashed border-slate-200 pb-0.5 inline-block"
                                >
                                  <span className="font-semibold">Call Transcript:</span>{" "}
                                  <span className="italic text-slate-500">
                                    "We are currently evaluating HubSpot's..."
                                  </span>
                                </div>
                                {hoveredSourceRow === "atlas-competitor" && (
                                  <div className="absolute z-50 bg-slate-900 text-slate-100 rounded-lg shadow-xl p-3 max-w-sm w-72 text-left space-y-2 border border-slate-700 -mt-20 left-4 pointer-events-auto">
                                    <p className="text-[11px] leading-relaxed text-slate-200">
                                      <strong>Call Transcript:</strong> "We are currently evaluating
                                      HubSpot's marketing hub alongside this."
                                    </p>
                                    <div className="flex justify-between items-center pt-1.5 border-t border-slate-800 text-[10px]">
                                      <span className="text-slate-400 font-bold uppercase tracking-wider">
                                        Activity Log
                                      </span>
                                      <a
                                        href="/"
                                        onClick={(e) => {
                                          e.preventDefault();
                                          toast.success(
                                            "Redirecting and highlighting transcript in Atlas Software activity history.",
                                          );
                                        }}
                                        className="text-indigo-400 hover:text-indigo-300 font-extrabold flex items-center gap-0.5 underline cursor-pointer"
                                      >
                                        View Email <ExternalLink className="h-2.5 w-2.5 inline" />
                                      </a>
                                    </div>
                                  </div>
                                )}
                              </td>
                              <td className="py-3 px-4">
                                <span className="bg-amber-50 text-amber-700 border border-amber-100 text-[10px] px-2 py-0.5 rounded font-extrabold">
                                  88%
                                </span>
                              </td>
                              <td className="py-3 px-4 text-right">
                                <div className="flex justify-end gap-1.5">
                                  <button
                                    onClick={() => setFeedbackModalRow("atlas-competitor")}
                                    className="rounded border border-slate-200 bg-white hover:bg-slate-50 font-bold text-[10px] px-2.5 py-1 text-slate-655"
                                  >
                                    Reject
                                  </button>
                                  <button
                                    onClick={() => {
                                      toast.success(
                                        `Approved Competitor sync: ${adminUpdates["atlas-competitor"] || editableCompetitor}`,
                                      );
                                      setActiveTableIssues((prev) =>
                                        prev.filter((id) => id !== "atlas-competitor"),
                                      );
                                      setSelectedTableRows((prev) =>
                                        prev.filter((id) => id !== "atlas-competitor"),
                                      );
                                    }}
                                    className="rounded bg-slate-900 hover:bg-slate-800 text-white font-bold text-[10px] px-3 py-1 shadow-sm"
                                  >
                                    Accept
                                  </button>
                                </div>
                              </td>
                            </tr>
                          )}

                        {/* Row 3: Globex Corp (High, 91%) */}
                        {activeTableIssues.includes("globex-stage") &&
                          (activeConfidenceFilter === "all" || activeConfidenceFilter === "high") &&
                          (activeIssueTypeFilter === "all" ||
                            activeIssueTypeFilter === "stage") && (
                            <tr className="hover:bg-slate-50/50 transition">
                              <td className="py-3 px-3 text-center">
                                <input
                                  type="checkbox"
                                  checked={selectedTableRows.includes("globex-stage")}
                                  onChange={() => toggleRowSelect("globex-stage")}
                                  className="rounded border-slate-300 focus:ring-indigo-500 h-3.5 w-3.5"
                                />
                              </td>
                              <td className="py-3 px-4">
                                <span className="font-extrabold text-slate-800">Globex Corp</span>
                              </td>
                              <td className="py-3 px-4 font-semibold text-slate-500">Stage</td>
                              <td className="py-3 px-4 text-slate-400">Discovery</td>
                              <td className="py-3 px-4">
                                <div className="flex items-center gap-1.5">
                                  <Sparkles className="h-3.5 w-3.5 text-violet-600 shrink-0" />
                                  <input
                                    type="text"
                                    value={editableStage}
                                    onChange={(e) => setEditableStage(e.target.value)}
                                    className="border border-slate-200 bg-white rounded px-2 py-1 font-extrabold text-slate-800 text-xs w-32 focus:outline-none focus:ring-1 focus:ring-violet-400 focus:border-violet-400 hover:border-slate-300 transition"
                                  />
                                </div>
                              </td>
                              <td className="py-3 px-4 relative">
                                <div
                                  onMouseEnter={() => setHoveredSourceRow("globex-stage")}
                                  onMouseLeave={() => setHoveredSourceRow(null)}
                                  className="text-slate-600 max-w-xs truncate cursor-help border-b border-dashed border-slate-200 pb-0.5 inline-block"
                                >
                                  <span className="font-semibold">Chorus Transcript:</span>{" "}
                                  <span className="italic text-slate-500">
                                    "We'd like to schedule a formal..."
                                  </span>
                                </div>
                                {hoveredSourceRow === "globex-stage" && (
                                  <div className="absolute z-50 bg-slate-900 text-slate-100 rounded-lg shadow-xl p-3 max-w-sm w-72 text-left space-y-2 border border-slate-700 -mt-20 left-4 pointer-events-auto">
                                    <p className="text-[11px] leading-relaxed text-slate-200">
                                      <strong>Chorus Transcript:</strong> "We'd like to schedule a
                                      formal proposal presentation next Monday to run through
                                      pricing."
                                    </p>
                                    <div className="flex justify-between items-center pt-1.5 border-t border-slate-800 text-[10px]">
                                      <span className="text-slate-400 font-bold uppercase tracking-wider">
                                        Activity Log
                                      </span>
                                      <a
                                        href="/"
                                        onClick={(e) => {
                                          e.preventDefault();
                                          toast.success(
                                            "Redirecting and highlighting Chorus timeline in Globex Corp activity history.",
                                          );
                                        }}
                                        className="text-indigo-400 hover:text-indigo-300 font-extrabold flex items-center gap-0.5 underline cursor-pointer"
                                      >
                                        View Email <ExternalLink className="h-2.5 w-2.5 inline" />
                                      </a>
                                    </div>
                                  </div>
                                )}
                              </td>
                              <td className="py-3 px-4">
                                <span className="bg-emerald-50 text-emerald-700 border border-emerald-100 text-[10px] px-2 py-0.5 rounded font-extrabold">
                                  91%
                                </span>
                              </td>
                              <td className="py-3 px-4 text-right">
                                <div className="flex justify-end gap-1.5">
                                  <button
                                    onClick={() => setFeedbackModalRow("globex-stage")}
                                    className="rounded border border-slate-200 bg-white hover:bg-slate-50 font-bold text-[10px] px-2.5 py-1 text-slate-655"
                                  >
                                    Reject
                                  </button>
                                  <button
                                    onClick={() => {
                                      toast.success(
                                        `Approved Stage sync: ${adminUpdates["globex-stage"] || editableStage}`,
                                      );
                                      setActiveTableIssues((prev) =>
                                        prev.filter((id) => id !== "globex-stage"),
                                      );
                                      setSelectedTableRows((prev) =>
                                        prev.filter((id) => id !== "globex-stage"),
                                      );
                                    }}
                                    className="rounded bg-slate-900 hover:bg-slate-800 text-white font-bold text-[10px] px-3 py-1 shadow-sm"
                                  >
                                    Accept
                                  </button>
                                </div>
                              </td>
                            </tr>
                          )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Inactive 'Need Data from AE' Tab */}
              {activeTableTab === "needs-ae" && (
                <div className="overflow-x-auto animate-fade-in">
                  <table className="w-full text-xs text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-400 font-bold uppercase tracking-wider text-[10px] bg-slate-50/50">
                        <th className="py-3 px-2 w-10 text-center">
                          <input
                            type="checkbox"
                            checked={
                              activeAeIssues.length > 0 &&
                              activeAeIssues.every((id) => selectedTableRows.includes(id))
                            }
                            onChange={(e) => {
                              if (e.target.checked)
                                setSelectedTableRows((prev) => [
                                  ...new Set([...prev, ...activeAeIssues]),
                                ]);
                              else
                                setSelectedTableRows((prev) =>
                                  prev.filter((id) => !activeAeIssues.includes(id)),
                                );
                            }}
                            className="rounded border-slate-350 focus:ring-indigo-500 h-3.5 w-3.5"
                          />
                        </th>
                        <th className="py-3 px-4 font-black">Deal Name</th>
                        <th className="py-3 px-4 font-black">Missing Details</th>
                        <th className="py-3 px-4 font-black">Assigned Owner (AE)</th>
                        <th className="py-3 px-4 font-black">Escalation / Nudge Status</th>
                        <th className="py-3 px-4 font-black">Admin Update</th>
                        <th className="py-3 px-4 text-right font-black">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                      {/* AE Row 1: Globex Corp - Economic Buyer */}
                      {activeAeIssues.includes("globex-missing") &&
                        (activeAeIssueTypeFilter === "all" ||
                          activeAeIssueTypeFilter === "economic-buyer") && (
                          <tr className="hover:bg-slate-50/50 transition">
                            <td className="py-3 px-2 text-center">
                              <input
                                type="checkbox"
                                checked={selectedTableRows.includes("globex-missing")}
                                onChange={() => toggleRowSelect("globex-missing")}
                                className="rounded border-slate-300 focus:ring-indigo-500 h-3.5 w-3.5"
                              />
                            </td>
                            <td className="py-3 px-4">
                              <span className="font-extrabold text-slate-800">
                                Globex Corp ($250k)
                              </span>
                            </td>
                            <td className="py-3 px-4 text-red-600 font-bold">
                              Economic Buyer (Missing)
                            </td>
                            <td className="py-3 px-4">Sarah Jenkins</td>
                            <td className="py-3 px-4 text-slate-500 font-medium">
                              🤖 Contextual alert sent 4 hours ago.
                            </td>
                            <td className="py-3 px-4">
                              <input
                                type="text"
                                value={globexEbInput}
                                onChange={(e) => setGlobexEbInput(e.target.value)}
                                placeholder="Enter Economic Buyer..."
                                className="w-36 bg-amber-50 border border-amber-200 rounded px-2 py-1 text-xs font-semibold text-amber-900 placeholder:text-amber-300 focus:outline-none focus:ring-1 focus:ring-amber-400"
                              />
                            </td>
                            <td className="py-3 px-4 text-right">
                              <div className="flex justify-end gap-1.5">
                                {globexEbInput && (
                                  <button
                                    onClick={() => {
                                      toast.success(
                                        `Saved Economic Buyer: ${globexEbInput} for Globex Corp`,
                                      );
                                      setActiveAeIssues((prev) =>
                                        prev.filter((id) => id !== "globex-missing"),
                                      );
                                      setSelectedTableRows((prev) =>
                                        prev.filter((id) => id !== "globex-missing"),
                                      );
                                    }}
                                    className="rounded bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[10px] px-2.5 py-1"
                                  >
                                    Save
                                  </button>
                                )}
                                <button
                                  onClick={() => {
                                    toast.success("Sent Slack Nudge to Sarah Jenkins");
                                  }}
                                  className="rounded bg-slate-900 hover:bg-slate-800 text-white font-bold text-[10px] px-2.5 py-1"
                                >
                                  Slack AE
                                </button>
                              </div>
                            </td>
                          </tr>
                        )}

                      {/* AE Row 2: Beta Retail - Next Step Date */}
                      {activeAeIssues.includes("beta-stale") &&
                        (activeAeIssueTypeFilter === "all" ||
                          activeAeIssueTypeFilter === "next-step") && (
                          <tr className="hover:bg-slate-50/50 transition">
                            <td className="py-3 px-2 text-center">
                              <input
                                type="checkbox"
                                checked={selectedTableRows.includes("beta-stale")}
                                onChange={() => toggleRowSelect("beta-stale")}
                                className="rounded border-slate-300 focus:ring-indigo-500 h-3.5 w-3.5"
                              />
                            </td>
                            <td className="py-3 px-4">
                              <span className="font-extrabold text-slate-800">Beta Retail</span>
                            </td>
                            <td className="py-3 px-4 text-red-600 font-bold">
                              Next Step Date (Past)
                            </td>
                            <td className="py-3 px-4">Dave Miller</td>
                            <td className="py-3 px-4 text-slate-500 font-medium">
                              🤖 Next Step warning sent 24 hours ago.
                            </td>
                            <td className="py-3 px-4">
                              <input
                                type="text"
                                value={betaNextStepInput}
                                onChange={(e) => setBetaNextStepInput(e.target.value)}
                                placeholder="Enter new date..."
                                className="w-36 bg-amber-50 border border-amber-200 rounded px-2 py-1 text-xs font-semibold text-amber-900 placeholder:text-amber-300 focus:outline-none focus:ring-1 focus:ring-amber-400"
                              />
                            </td>
                            <td className="py-3 px-4 text-right">
                              <div className="flex justify-end gap-1.5">
                                {betaNextStepInput && (
                                  <button
                                    onClick={() => {
                                      toast.success(
                                        `Saved Next Step Date: ${betaNextStepInput} for Beta Retail`,
                                      );
                                      setActiveAeIssues((prev) =>
                                        prev.filter((id) => id !== "beta-stale"),
                                      );
                                      setSelectedTableRows((prev) =>
                                        prev.filter((id) => id !== "beta-stale"),
                                      );
                                    }}
                                    className="rounded bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[10px] px-2.5 py-1"
                                  >
                                    Save
                                  </button>
                                )}
                                <button
                                  onClick={() => {
                                    toast.success("Sent Slack Nudge to Dave Miller");
                                  }}
                                  className="rounded bg-slate-900 hover:bg-slate-800 text-white font-bold text-[10px] px-2.5 py-1"
                                >
                                  Slack AE
                                </button>
                              </div>
                            </td>
                          </tr>
                        )}

                      {/* Empty state when all resolved */}
                      {activeAeIssues.filter(
                        (id) =>
                          activeAeIssueTypeFilter === "all" ||
                          (activeAeIssueTypeFilter === "economic-buyer" &&
                            id === "globex-missing") ||
                          (activeAeIssueTypeFilter === "next-step" && id === "beta-stale"),
                      ).length === 0 && (
                        <tr>
                          <td
                            colSpan={7}
                            className="py-10 text-center text-slate-400 font-semibold text-xs"
                          >
                            <CheckCircle2 className="h-8 w-8 text-emerald-500 mx-auto mb-2" />
                            All items resolved! No pending AE data requests.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          {/* Feedback collection modal */}
          {feedbackModalRow && (
            <div className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden">
              <div
                className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm"
                onClick={() => setFeedbackModalRow(null)}
              />
              <div className="relative bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 text-slate-800 animate-scale-up space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <h3 className="text-sm font-black text-slate-850 flex items-center gap-1.5">
                    <Sparkles className="h-4.5 w-4.5 text-indigo-650 animate-spin" />
                    <span>Submit Rejection Feedback</span>
                  </h3>
                  <button
                    onClick={() => setFeedbackModalRow(null)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-150 hover:text-slate-700 transition"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <div className="space-y-3 text-xs leading-relaxed text-left">
                  <p className="text-slate-500 font-semibold">
                    Why are you rejecting this suggestion? Help refine our policy algorithms:
                  </p>
                  <textarea
                    value={rejectionFeedback}
                    onChange={(e) => setRejectionFeedback(e.target.value)}
                    placeholder="e.g. Customer changed close date due to delayed onboarding, competitor list is outdated, etc."
                    className="w-full text-xs border border-slate-200 rounded p-2 focus:ring-1 focus:ring-indigo-500 outline-none h-24"
                  />
                </div>
                <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                  <button
                    onClick={() => setFeedbackModalRow(null)}
                    className="rounded border border-slate-200 bg-white hover:bg-slate-50 font-bold text-xs px-3 py-1.5 text-slate-655"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => {
                      toast.success("Feedback collected! Suggestion rejected successfully.");
                      setFeedbackModalRow(null);
                      setRejectionFeedback("");
                    }}
                    className="rounded bg-indigo-650 hover:bg-indigo-500 text-white font-bold text-xs px-4 py-2 shadow-sm"
                  >
                    Submit Feedback
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Evidence Details Modal Dialog Overlay */}
          {evidenceModalItem && (
            <div className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden">
              <div
                className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm"
                onClick={() => setEvidenceModalItem(null)}
              />
              <div className="relative bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 text-slate-800 animate-scale-up space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <h3 className="text-sm font-black text-slate-850 flex items-center gap-1.5">
                    <Sparkles className="h-4.5 w-4.5 text-emerald-650" />
                    <span>Evidence Snippets: {evidenceModalItem.title}</span>
                  </h3>
                  <button
                    onClick={() => setEvidenceModalItem(null)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-150 hover:text-slate-700 transition"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <div className="space-y-3 text-xs leading-relaxed text-left">
                  <div>
                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-wider block mb-1">
                      Source Information
                    </span>
                    <span className="bg-slate-100 border border-slate-200 px-2 py-1 rounded text-slate-700 font-bold">
                      {evidenceModalItem.source}
                    </span>
                  </div>
                  <div>
                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-wider block mb-1">
                      Raw Scraped Extract
                    </span>
                    <p className="bg-slate-50 border border-slate-200 p-3 rounded-lg text-slate-750 italic font-semibold leading-normal">
                      {evidenceModalItem.reason}
                    </p>
                  </div>
                  <div className="pt-2 border-t border-slate-100 text-[10px] text-slate-400 font-medium">
                    AI verification confirms that the latest Gong review transcript overrides CRM
                    values with a confidence of 94%.
                  </div>
                </div>
                <div className="flex justify-end pt-2">
                  <button
                    onClick={() => setEvidenceModalItem(null)}
                    className="rounded bg-slate-900 hover:bg-slate-850 text-white font-bold text-xs px-4 py-2 shadow-sm"
                  >
                    Dismiss
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Section 4 - Where is data breaking? Dropdown & AI Summary View */}
          {!showOnlyDataHealth && (
            <>
              <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div className="space-y-1 text-left">
                <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
                  Where is data breaking?
                </h3>
                <p className="text-xs text-slate-500 font-semibold">
                  Analyze the density of data quality violations across core vectors.
                </p>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="text-xs font-bold text-slate-500">Analyze data by:</span>
                <select
                  value={breakingView}
                  onChange={(e) => setBreakingView(e.target.value as "ae" | "stage" | "type")}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 transition outline-none focus:ring-1 focus:ring-indigo-400 cursor-pointer shadow-xs"
                >
                  <option value="ae">👤 Account Executives (AEs)</option>
                  <option value="stage">📈 Deal Stages</option>
                  <option value="type">💼 Deal Types / Segments</option>
                </select>
              </div>
            </div>

            {/* AI Summary Banner */}
            <div className="rounded-xl border border-violet-200 bg-violet-50/50 px-4 py-3.5 flex items-start gap-3">
              <span className="text-lg pt-0.5" role="img" aria-label="lightbulb">
                💡
              </span>
              <div className="text-xs text-violet-950 leading-relaxed font-semibold text-left">
                <span className="font-extrabold text-violet-950 text-xs">AI Summary: </span>
                Most data quality issues originate from{" "}
                <span className="font-extrabold text-indigo-700">Jack Newman (AE)</span>, the{" "}
                <span className="font-extrabold text-indigo-700">Negotiation stage</span>, and the{" "}
                <span className="font-extrabold text-indigo-700">Enterprise New Business</span> deal
                type.
              </div>
            </div>

            {/* Dropdown-selected View Table */}
            <div className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-2xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-[10px] font-black text-slate-500 uppercase tracking-wider">
                      <th
                        onClick={() => {
                          if (breakingSortField === "name") {
                            setBreakingSortOrder(breakingSortOrder === "asc" ? "desc" : "asc");
                          } else {
                            setBreakingSortField("name");
                            setBreakingSortOrder("asc");
                          }
                        }}
                        className="px-5 py-3 whitespace-nowrap cursor-pointer hover:bg-slate-100 hover:text-indigo-600 transition-colors select-none group"
                      >
                        <div className="flex items-center gap-1">
                          <span>Name / Entity</span>
                          <span className="text-slate-400 group-hover:text-indigo-500">
                            {breakingSortField === "name"
                              ? breakingSortOrder === "asc"
                                ? "↑"
                                : "↓"
                              : "⇅"}
                          </span>
                        </div>
                      </th>
                      <th
                        onClick={() => {
                          if (breakingSortField === "score") {
                            setBreakingSortOrder(breakingSortOrder === "asc" ? "desc" : "asc");
                          } else {
                            setBreakingSortField("score");
                            setBreakingSortOrder("desc");
                          }
                        }}
                        className="px-5 py-3 whitespace-nowrap cursor-pointer hover:bg-slate-100 hover:text-indigo-600 transition-colors select-none group"
                      >
                        <div className="flex items-center gap-1">
                          <span>Data Health</span>
                          <span className="text-slate-400 group-hover:text-indigo-500">
                            {breakingSortField === "score"
                              ? breakingSortOrder === "asc"
                                ? "↑"
                                : "↓"
                              : "⇅"}
                          </span>
                        </div>
                      </th>
                      <th
                        onClick={() => {
                          if (breakingSortField === "issuesCount") {
                            setBreakingSortOrder(breakingSortOrder === "asc" ? "desc" : "asc");
                          } else {
                            setBreakingSortField("issuesCount");
                            setBreakingSortOrder("desc");
                          }
                        }}
                        className="px-5 py-3 whitespace-nowrap cursor-pointer hover:bg-slate-100 hover:text-indigo-600 transition-colors select-none group"
                      >
                        <div className="flex items-center gap-1">
                          <span>Total Violations</span>
                          <span className="text-slate-400 group-hover:text-indigo-500">
                            {breakingSortField === "issuesCount"
                              ? breakingSortOrder === "asc"
                                ? "↑"
                                : "↓"
                              : "⇅"}
                          </span>
                        </div>
                      </th>
                      <th className="px-5 py-3 whitespace-nowrap select-none">Primary Violation</th>
                      <th className="px-5 py-3 whitespace-nowrap text-right select-none">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {(() => {
                      const sortedBreakingItems = [...breakingViewData[breakingView]].sort(
                        (a, b) => {
                          if (breakingSortField === "name") {
                            return breakingSortOrder === "asc"
                              ? a.name.localeCompare(b.name)
                              : b.name.localeCompare(a.name);
                          } else if (breakingSortField === "score") {
                            return breakingSortOrder === "asc"
                              ? a.score - b.score
                              : b.score - a.score;
                          } else {
                            return breakingSortOrder === "asc"
                              ? a.issuesCount - b.issuesCount
                              : b.issuesCount - a.issuesCount;
                          }
                        },
                      );

                      return sortedBreakingItems.map((item) => (
                        <tr key={item.id} className="hover:bg-slate-50/50 transition-colors group">
                          <td className="px-5 py-3.5">
                            <div className="flex flex-col gap-0.5 text-left">
                              <span className="font-extrabold text-slate-800 text-sm leading-snug">
                                {item.name}
                              </span>
                              <span className="text-[10px] text-slate-400 font-bold tracking-wide uppercase">
                                {item.role}
                              </span>
                            </div>
                          </td>
                          <td className="px-5 py-3.5">
                            <div className="flex items-center gap-3 w-40">
                              <span className="font-extrabold text-slate-700 min-w-[32px]">
                                {item.score}%
                              </span>
                              <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden border border-slate-200/50">
                                <div
                                  className={`h-full rounded-full transition-all duration-500 ${
                                    item.score < 70
                                      ? "bg-red-500"
                                      : item.score < 90
                                        ? "bg-amber-500"
                                        : "bg-emerald-500"
                                  }`}
                                  style={{ width: `${item.score}%` }}
                                />
                              </div>
                            </div>
                          </td>
                          <td className="px-5 py-3.5">
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${
                                item.issuesCount > 15
                                  ? "bg-red-50 text-red-700 border-red-200"
                                  : item.issuesCount > 8
                                    ? "bg-amber-50 text-amber-700 border-amber-200"
                                    : "bg-emerald-50 text-emerald-700 border-emerald-200"
                              }`}
                            >
                              {item.issuesCount} Violations
                            </span>
                          </td>
                          <td className="px-5 py-3.5 text-left">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-slate-800 text-xs truncate max-w-xs">
                                {item.mostBrokenRule}
                              </span>
                              <span className="font-extrabold text-red-600 bg-red-50 px-1.5 py-0.5 rounded text-[10px]">
                                {item.mostBrokenRuleCount}x
                              </span>
                            </div>
                          </td>
                          <td className="px-5 py-3.5 text-right whitespace-nowrap">
                            <button
                              onClick={() => setBreakingDrilldownItem(item)}
                              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-indigo-50/50 hover:text-indigo-600 hover:border-indigo-200 transition cursor-pointer shadow-3xs active:scale-98 outline-none"
                            >
                              Drill Down
                            </button>
                          </td>
                        </tr>
                      ));
                    })()}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Breaking Data Drilldown Modal */}
          {breakingDrilldownItem && (
            <div className="fixed inset-0 z-50 overflow-y-auto text-slate-850">
              {/* Backdrop */}
              <div
                className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs transition-opacity duration-300"
                onClick={() => setBreakingDrilldownItem(null)}
              />

              {/* Modal Container */}
              <div className="flex min-h-screen items-center justify-center p-4">
                <div className="relative w-full max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl transition-all duration-300 animate-in fade-in zoom-in-95 text-left">
                  {/* Header */}
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3.5 mb-4">
                    <div className="space-y-0.5">
                      <h3 className="text-base font-extrabold text-slate-900 tracking-tight">
                        Data Quality Drilldown: {breakingDrilldownItem.name}
                      </h3>
                      <p className="text-xs text-slate-500 font-semibold">
                        Anomalies & rule violations detected for this{" "}
                        {breakingDrilldownItem.role.toLowerCase()}.
                      </p>
                    </div>
                    <button
                      onClick={() => setBreakingDrilldownItem(null)}
                      className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition"
                      aria-label="Close modal"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  {/* Body */}
                  <div className="space-y-5">
                    {/* Rule Violation Summary Block */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div className="rounded-xl border border-red-100 bg-red-50/40 p-4 space-y-1.5">
                        <span className="text-[9px] uppercase font-bold text-red-500 tracking-wider">
                          🚨 Most Broken Rule (Primary)
                        </span>
                        <h4 className="text-sm font-black text-slate-800 leading-tight">
                          {breakingDrilldownItem.mostBrokenRule}
                        </h4>
                        <p className="text-xs text-slate-600 font-semibold">
                          Broken{" "}
                          <span className="font-extrabold text-red-600">
                            {breakingDrilldownItem.mostBrokenRuleCount} times
                          </span>{" "}
                          across active pipeline opportunities.
                        </p>
                      </div>

                      <div className="rounded-xl border border-amber-100 bg-amber-50/40 p-4 space-y-1.5">
                        <span className="text-[9px] uppercase font-bold text-amber-600 tracking-wider">
                          ⚠️ Second Most Broken Rule
                        </span>
                        <h4 className="text-sm font-black text-slate-800 leading-tight">
                          {breakingDrilldownItem.secondBrokenRule}
                        </h4>
                        <p className="text-xs text-slate-600 font-semibold">
                          Broken{" "}
                          <span className="font-extrabold text-amber-700">
                            {breakingDrilldownItem.secondBrokenRuleCount} times
                          </span>{" "}
                          across active pipeline opportunities.
                        </p>
                      </div>
                    </div>

                    {/* Affected Deals Table */}
                    <div className="space-y-2">
                      <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                        Affected Opportunities ({breakingDrilldownItem.affectedDeals.length})
                      </h4>

                      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
                        <table className="w-full text-left text-xs border-collapse">
                          <thead>
                            <tr className="bg-slate-50 text-[10px] uppercase font-bold text-slate-400 tracking-wider border-b border-slate-200">
                              <th className="p-3">Deal Name</th>
                              <th className="p-3">Field / Policy</th>
                              <th className="p-3">Detected Anomaly</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 font-medium">
                            {breakingDrilldownItem.affectedDeals.map(
                              (deal: BreakingDealIssue, idx: number) => (
                                <tr key={idx} className="hover:bg-slate-50/50">
                                  <td className="p-3 font-bold text-slate-850">{deal.name}</td>
                                  <td className="p-3">
                                    <span className="inline-flex items-center rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-600 border border-slate-200">
                                      {deal.field}
                                    </span>
                                  </td>
                                  <td className="p-3 text-slate-600 leading-relaxed font-semibold">
                                    {deal.reason}
                                  </td>
                                </tr>
                              ),
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {/* Recommendations */}
                    <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 text-xs text-slate-600 leading-relaxed text-left">
                      <span className="font-bold text-slate-800 block mb-1">
                        💡 Smart AI Recommendation
                      </span>
                      To resolve these issues, launch an automated CRM nudge sequence to prompt the
                      owners of these deals. The AI can also draft specific emails retrieving the
                      missing data from associated customer communications.
                    </div>
                  </div>

                  {/* Footer */}
                  <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-3.5 mt-5">
                    <button
                      onClick={() => setBreakingDrilldownItem(null)}
                      className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 transition cursor-pointer"
                    >
                      Close
                    </button>
                    <button
                      onClick={() => {
                        toast.success(
                          `Nudge notifications sent for ${breakingDrilldownItem.name} issues!`,
                        );
                        setBreakingDrilldownItem(null);
                      }}
                      className="rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-4 py-2 transition active:scale-95 cursor-pointer shadow-md"
                    >
                      ⚡ Send Automated Nudge
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </>
      )}

        {/* Section 5 - Human vs AI Contributions + Weekly Pipeline Changes */}
        {!showOnlyDataHealth && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Human vs AI Contributions */}
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
              <div className="border-b border-slate-100 pb-3">
                <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
                  Human vs AI Contributions
                </h3>
                <p className="text-[11px] text-slate-500">
                  Who updated pipeline fields and how accurate are they?
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-center">
                {/* Visual Chart */}
                <div className="flex items-center gap-4">
                  <div className="relative h-24 w-24 shrink-0 flex items-center justify-center">
                    <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                      <circle
                        cx="18"
                        cy="18"
                        r="15.915"
                        fill="transparent"
                        stroke="#f1f5f9"
                        strokeWidth="3"
                      />
                      <circle
                        cx="18"
                        cy="18"
                        r="15.915"
                        fill="transparent"
                        stroke="#0f172a"
                        strokeWidth="3.5"
                        strokeDasharray="72 28"
                        strokeDashoffset="0"
                      />
                      <circle
                        cx="18"
                        cy="18"
                        r="15.915"
                        fill="transparent"
                        stroke="#10b981"
                        strokeWidth="3.5"
                        strokeDasharray="22 78"
                        strokeDashoffset="-72"
                      />
                      <circle
                        cx="18"
                        cy="18"
                        r="15.915"
                        fill="transparent"
                        stroke="#6366f1"
                        strokeWidth="3.5"
                        strokeDasharray="6 94"
                        strokeDashoffset="-94"
                      />
                    </svg>
                    <div className="absolute text-center">
                      <span className="text-[8px] font-bold text-slate-400 uppercase block">
                        Edits
                      </span>
                      <span className="text-xs font-black text-slate-800">5.4K</span>
                    </div>
                  </div>

                  <div className="space-y-1.5 text-[11px] flex-1">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-slate-500">Human Updates</span>
                      <span className="font-bold text-slate-800">72%</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-emerald-600">AI Agent Auto-Fixes</span>
                      <span className="font-bold text-emerald-700">22%</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-indigo-600">Workflow Auto</span>
                      <span className="font-bold text-indigo-700">6%</span>
                    </div>
                  </div>
                </div>

                {/* Accuracies */}
                <div className="space-y-2 border-l border-slate-100 pl-6">
                  <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                    Average Field Accuracy
                  </span>
                  <div className="space-y-1.5 text-xs">
                    <div className="flex justify-between">
                      <span className="font-medium text-slate-500">Human Input Accuracy:</span>
                      <span className="font-bold text-slate-800">84%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-medium text-emerald-600">AI Agent Accuracy:</span>
                      <span className="font-bold text-emerald-700">96%</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="border-t border-slate-100 pt-3 flex items-center justify-between text-xs">
                <span className="text-slate-500">AI Recommendation Acceptance:</span>
                <span className="font-bold text-emerald-600">
                  91% <span className="text-slate-400 font-normal">Accepted</span> /{" "}
                  <span className="text-red-500 font-normal">9% Rejected</span>
                </span>
              </div>
            </div>

            {/* Weekly Pipeline Changes */}
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
              <div className="border-b border-slate-100 pb-3">
                <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
                  What changed this week?
                </h3>
                <p className="text-[11px] text-slate-500">
                  Weekly change metrics comparing humans and AI agents. Click to view filtered event
                  logs.
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  {
                    label: "Records Updated",
                    value: "843",
                    change: "↑ 12%",
                    tone: "success",
                    onClick: () => {
                      setEventLogSearchQuery("");
                      setEventLogActionFilter("All");
                      setEventLogActorFilter("All");
                      setActiveTab("event-logs");
                      toast.success("Navigated to Event Logs showing all weekly changes!");
                    },
                  },
                  {
                    label: "AI Updates",
                    value: "185",
                    change: "↑ 24%",
                    tone: "success",
                    onClick: () => {
                      setEventLogSearchQuery("");
                      setEventLogActionFilter("All");
                      setEventLogActorFilter("AI Agent");
                      setActiveTab("event-logs");
                      toast.success("Navigated to Event Logs showing AI Agent updates!");
                    },
                  },
                  {
                    label: "Human Updates",
                    value: "658",
                    change: "↓ 4%",
                    tone: "muted",
                    onClick: () => {
                      setEventLogSearchQuery("");
                      setEventLogActionFilter("Manual Update");
                      setEventLogActorFilter("Human");
                      setActiveTab("event-logs");
                      toast.success("Navigated to Event Logs showing Human manual updates!");
                    },
                  },
                  {
                    label: "Policies Triggered",
                    value: "42",
                    change: "↑ 18%",
                    tone: "success",
                    onClick: () => {
                      setEventLogSearchQuery("Policy");
                      setEventLogActionFilter("All");
                      setEventLogActorFilter("All");
                      setActiveTab("event-logs");
                      toast.success("Navigated to Event Logs showing Policy triggers!");
                    },
                  },
                  {
                    label: "Auto Fixes Applied",
                    value: "112",
                    change: "↑ 31%",
                    tone: "success",
                    onClick: () => {
                      setEventLogSearchQuery("");
                      setEventLogActionFilter("AI Auto-Filled");
                      setEventLogActorFilter("AI Agent");
                      setActiveTab("event-logs");
                      toast.success("Navigated to Event Logs showing AI Auto-Fixes!");
                    },
                  },
                  {
                    label: "Recommendations Accepted",
                    value: "91%",
                    change: "— 0%",
                    tone: "muted",
                    onClick: () => {
                      setEventLogSearchQuery("");
                      setEventLogActionFilter("Admin Approved");
                      setEventLogActorFilter("Admin");
                      setActiveTab("event-logs");
                      toast.success("Navigated to Event Logs showing Approved recommendations!");
                    },
                  },
                  {
                    label: "Recommendations Rejected",
                    value: "9%",
                    change: "↑ 2%",
                    tone: "danger",
                    onClick: () => {
                      setEventLogSearchQuery("");
                      setEventLogActionFilter("Human Rejected");
                      setEventLogActorFilter("Human");
                      setActiveTab("event-logs");
                      toast.success("Navigated to Event Logs showing Rejected recommendations!");
                    },
                  },
                ].map((item, idx) => (
                  <button
                    key={idx}
                    onClick={item.onClick}
                    className="bg-slate-50/65 rounded-xl border border-slate-200/50 p-2.5 flex flex-col justify-between text-left hover:border-indigo-300 hover:bg-indigo-50/10 hover:shadow-2xs transition-all cursor-pointer group outline-none focus:ring-1 focus:ring-indigo-400"
                  >
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wide leading-tight group-hover:text-indigo-600 transition-colors">
                      {item.label}
                    </span>
                    <div className="flex items-baseline justify-between mt-1 w-full">
                      <span className="text-base font-black text-slate-800">{item.value}</span>
                      <span
                        className={`text-[9px] font-bold ${
                          item.tone === "success"
                            ? "text-emerald-600"
                            : item.tone === "danger"
                              ? "text-red-500"
                              : "text-slate-400"
                        }`}
                      >
                        {item.change}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    )}

      {activeTab === "policies" && (
        <div className="p-6 max-w-7xl mx-auto w-full space-y-6 animate-fade-in">
          {/* Current Agent Policies Section */}
          <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
              <div className="space-y-1 text-left">
                <h3 className="text-sm font-bold text-slate-800">Data Quality Policies</h3>
                <p className="text-[11px] text-slate-400">
                  Configure AI levels of autonomy and monitoring parameters
                </p>
              </div>
              <button
                onClick={openCreatePolicyDrawer}
                className="flex items-center gap-1 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-bold text-white shadow hover:bg-slate-800 transition cursor-pointer"
              >
                + Create Policy
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                    <th className="p-4">Policy Name</th>
                    <th className="p-4">Target Object</th>
                    <th className="p-4">Target Field</th>
                    <th className="p-4">Evaluation Engine</th>
                    <th className="p-4 text-center">Status</th>
                    <th className="p-4 text-center">Total Enrolled</th>
                    <th className="p-4 text-center">Active Enrolled</th>
                    <th className="p-4">Updated by</th>
                    <th className="p-4">Updated At</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                  {policies.map((p) => {
                    const objectVal = p.targetObject || "Opportunity";
                    const fieldVal = p.targetField || p.intelligentField || "Decision Maker";
                    const engineVal = p.evaluationEngine || "Agentic";
                    const totalVal = p.totalEnrolled ?? 184;
                    const activeVal = p.activeEnrolled ?? 142;
                    const updatedByVal = p.updatedBy || p.ownedBy || "Susmitha Damarla";
                    const updatedAtVal = p.updatedAt || "Jul 21, 2026";

                    return (
                      <tr key={p.id} className="hover:bg-slate-50/50 transition-colors">
                        {/* Policy Name */}
                        <td className="p-4">
                          <div className="font-bold text-slate-850 text-xs">{p.policyName}</div>
                        </td>

                        {/* Target Object */}
                        <td className="p-4">
                          <span className="font-semibold text-slate-700 bg-slate-100 px-2 py-0.5 rounded text-[11px] border border-slate-200">
                            {objectVal}
                          </span>
                        </td>

                        {/* Target Field */}
                        <td className="p-4">
                          <span className="font-mono text-[10px] font-bold bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-md border border-indigo-150">
                            {fieldVal}
                          </span>
                        </td>

                        {/* Evaluation Engine */}
                        <td className="p-4">
                          {engineVal === "Agentic" ? (
                            <span className="inline-flex items-center gap-1 rounded-md bg-indigo-50 text-indigo-700 px-2 py-0.5 text-[10px] font-bold border border-indigo-200">
                              <Sparkles className="h-2.5 w-2.5 text-indigo-600 animate-pulse" />
                              Agentic
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 text-slate-700 px-2 py-0.5 text-[10px] font-bold border border-slate-200">
                              ⚙️ Deterministic
                            </span>
                          )}
                        </td>

                        {/* Status */}
                        <td className="p-4 text-center">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[9.5px] font-extrabold ${
                              p.status === "Enabled"
                                ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                : p.status === "Needs Review"
                                  ? "bg-amber-50 text-amber-700 border border-amber-200"
                                  : "bg-rose-50 text-rose-700 border border-rose-200"
                            }`}
                          >
                            {p.status}
                          </span>
                        </td>

                        {/* Total Enrolled */}
                        <td className="p-4 text-center font-bold text-slate-800">
                          {totalVal}
                        </td>

                        {/* Active Enrolled */}
                        <td className="p-4 text-center font-extrabold text-indigo-600">
                          {activeVal}
                        </td>

                        {/* Updated by */}
                        <td className="p-4 text-slate-750 font-semibold text-xs whitespace-nowrap">
                          {updatedByVal}
                        </td>

                        {/* Updated At */}
                        <td className="p-4 text-slate-400 font-medium text-[11px] whitespace-nowrap">
                          {updatedAtVal}
                        </td>

                        {/* Actions */}
                        <td className="p-4 text-right space-x-1.5 whitespace-nowrap">
                          <button
                            onClick={() => handleTogglePolicyStatus(p.id)}
                            className="text-[10px] font-bold text-slate-500 hover:text-slate-800 cursor-pointer"
                          >
                            {p.status === "Enabled" ? "Pause" : "Resume"}
                          </button>
                          <span className="text-slate-200">|</span>
                          <button
                            onClick={() => openDuplicatePolicyDrawer(p)}
                            className="text-[10px] font-bold text-slate-500 hover:text-slate-800 cursor-pointer"
                          >
                            Duplicate
                          </button>
                          <span className="text-slate-200">|</span>
                          <button
                            onClick={openCreatePolicyDrawer}
                            className="text-[10px] font-bold text-indigo-600 hover:text-indigo-800 cursor-pointer"
                          >
                            Edit
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* REPORTS TAB */}
      {activeTab === "reports" && (
        <div className="p-6 max-w-7xl mx-auto w-full space-y-6 animate-fade-in text-slate-800">
          {forecastReportState === "idle" ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-8 shadow-sm text-center space-y-6 max-w-4xl mx-auto my-8">
              <div className="mx-auto w-16 h-16 bg-indigo-50 rounded-full flex items-center justify-center text-indigo-650">
                <TrendingUp className="h-8 w-8 animate-pulse" />
              </div>
              <div className="space-y-2">
                <h2 className="text-xl font-extrabold text-slate-850">
                  Q3 Forecast Audit & Commitment
                </h2>
                <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
                  Analyze active opportunities, detect critical qualification gaps (MEDDPICC), and
                  cross-examine with transcript intelligence to generate a verified forecast report.
                </p>
              </div>

              <div className="max-w-md mx-auto grid grid-cols-2 gap-3 text-left border border-slate-150 rounded-xl p-4 bg-slate-50/50">
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase text-slate-400 block tracking-wider">
                    Forecast Quarter
                  </label>
                  <span className="text-xs font-bold text-slate-700 block">Q3 2026 Commit</span>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase text-slate-400 block tracking-wider">
                    Territory / Team
                  </label>
                  <span className="text-xs font-bold text-slate-700 block">
                    West Division Rollup
                  </span>
                </div>
              </div>

              <div>
                <button
                  onClick={() => {
                    setForecastReportState("running");
                    setTimeout(() => {
                      setForecastReportState("ready");
                      toast.success("Forecast audit complete! 5 issues found.");
                    }, 1500);
                  }}
                  className="rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-6 py-3.5 shadow-lg hover:shadow-indigo-500/10 transition-all hover:-translate-y-0.5 active:scale-98 flex items-center gap-2 mx-auto cursor-pointer"
                >
                  <Bot className="h-4 w-4" />
                  <span>Generate Forecast Report</span>
                </button>
              </div>
            </div>
          ) : forecastReportState === "running" ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-8 shadow-sm text-center space-y-6 max-w-xl mx-auto py-16 my-8">
              <div className="mx-auto flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600" />
              </div>
              <div className="space-y-2">
                <h3 className="text-sm font-extrabold text-slate-800">
                  Running AI Forecast Audit...
                </h3>
                <p className="text-[11px] text-slate-400">
                  Evaluating CRM data and unstructured source transcripts...
                </p>
              </div>
              <div className="text-[10px] font-bold text-indigo-655 bg-indigo-50 px-3 py-1 rounded-full inline-block animate-pulse">
                Verifying Close Dates against latest transcripts & emails
              </div>
            </div>
          ) : (
            <>
              {/* AI Data Health Alert / Policy Enabled Banner */}
              {areCopilotPoliciesSaved ? (
                <div className="flex flex-col md:flex-row md:items-center justify-between bg-emerald-50/95 border border-emerald-200 rounded-xl p-4.5 shadow-sm gap-4 animate-fade-in">
                  <div className="flex items-start gap-3">
                    <span className="text-2xl mt-0.5">✨</span>
                    <div className="space-y-0.5 text-left">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-black uppercase tracking-wider text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded border border-emerald-200">
                          AI DATA HEALTH SECURITY POLICIES ENABLED
                        </span>
                        <span className="text-xs font-black text-emerald-750 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 flex items-center gap-1">
                          <Check className="h-3 w-3 text-emerald-600" /> Active & Secure
                        </span>
                      </div>
                      <h3 className="text-sm font-extrabold text-slate-900 mt-1">
                        Your Q3 Forecast is now verified and secure!
                      </h3>
                      <p className="text-[11px] text-slate-500 font-medium leading-relaxed">
                        AI-driven{" "}
                        <strong className="text-emerald-750 font-extrabold">
                          Close Date verification
                        </strong>{" "}
                        (transcripts & emails) is active. Negotiation{" "}
                        <strong className="text-emerald-750 font-extrabold">Stage gate rule</strong>{" "}
                        is enforcing clean 'Next Step' fields.{" "}
                        <span className="font-extrabold text-slate-800">
                          3 pipeline records successfully corrected.
                        </span>
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5 shrink-0">
                    <button
                      onClick={() => {
                        setIsFixCopilotModalOpen(true);
                      }}
                      className="rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs px-4 py-2.5 shadow-sm hover:shadow-emerald-500/10 flex items-center gap-1.5 transition cursor-pointer"
                    >
                      <Settings2 className="h-3.5 w-3.5" />
                      <span>Configure Policies</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col md:flex-row md:items-center justify-between bg-violet-50/95 border border-violet-200 rounded-xl p-4.5 shadow-sm gap-4 animate-fade-in">
                  <div className="flex items-start gap-3">
                    <span className="text-2xl mt-0.5">🧠</span>
                    <div className="space-y-0.5 text-left">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-black uppercase tracking-wider text-violet-700 bg-violet-100 px-2 py-0.5 rounded border border-violet-200">
                          AI DATA HEALTH ALERT
                        </span>
                        <span className="text-xs font-black text-rose-650 bg-rose-50 px-2 py-0.5 rounded border border-rose-100">
                          Risk Found
                        </span>
                      </div>
                      <h3 className="text-sm font-extrabold text-slate-900 mt-1">
                        2 data mismatches found inflating your Q3 Forecast by $0.8M.
                      </h3>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      onClick={() => {
                        navigate({ to: "/data-quality-center" });
                        setActiveTab("overview");
                        toast.success("Navigated to Data Quality Center Overview!");
                      }}
                      className="rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs px-4 py-2.5 shadow-sm hover:shadow-indigo-500/10 flex items-center gap-1.5 transition cursor-pointer"
                    >
                      <span>Fix issues from <span className="underline decoration-indigo-300 hover:text-indigo-100">Data Quality control center</span></span>
                    </button>

                    <button
                      onClick={() => {
                        setIsCopilotDrawerOpen(true);
                        setCopilotViewMode("panel");
                        setCopilotChatState("greet");
                        setCopilotStep(0);
                        setSelectedCopilotIssues([0, 1]);
                        setIssue1Action(null);
                        setIssue2Action(null);
                        setInChatPoliciesSaved(false);
                        setIsInChatSaving(false);
                        toast.success("Opening AI Forecast Copilot panel to fix issues!");
                      }}
                      className="rounded-lg bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-extrabold text-xs px-4 py-2.5 shadow-xs flex items-center gap-1.5 transition cursor-pointer"
                    >
                      <Sparkles className="h-3.5 w-3.5 text-indigo-600 animate-pulse" />
                      <span>Fix Issues with Copilot</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Bookings / Renewals Selection Headers */}
              <div className="flex items-center justify-between">
                <div className="flex bg-slate-100 p-0.5 rounded-lg border border-slate-200">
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
                        <td className="p-3.5 text-right font-black text-slate-800">$900,000 USD</td>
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
                            <td className="p-3.5 text-right text-slate-855 font-bold">{user.ai}</td>
                            <td className="p-3.5 text-right text-slate-600">{user.commit}</td>
                            <td className="p-3.5 text-right text-slate-600">{user.high}</td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* CRITICAL ISSUES RESOLUTION SIDEBAR ("FIX NOW") */}
      {isFixNowSidebarOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden text-slate-800">
          <div
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity animate-fade-in"
            onClick={() => setIsFixNowSidebarOpen(false)}
          />

          <div className="absolute inset-y-0 right-0 pl-10 max-w-full flex">
            <div className="w-screen max-w-md bg-white shadow-2xl border-l border-slate-200 flex flex-col justify-between animate-slide-left">
              {/* Header */}
              <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                <div className="space-y-0.5 text-left">
                  <span className="text-[9px] font-black uppercase tracking-wider text-rose-600 bg-rose-50 px-2 py-0.5 rounded border border-rose-100">
                    Fix Now Mode
                  </span>
                  <h2 className="text-sm font-bold text-slate-800 flex items-center gap-1.5 mt-1">
                    <span>Critical Issues Resolution</span>
                  </h2>
                </div>
                <button
                  onClick={() => setIsFixNowSidebarOpen(false)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition"
                >
                  <X className="h-4.5 w-4.5" />
                </button>
              </div>

              {/* Bulk action selection header */}
              <div className="bg-slate-50 px-5 py-3 border-b border-slate-150 flex items-center justify-between text-xs">
                <span className="font-bold text-slate-500">Bulk AE Operations</span>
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
                  className="rounded bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[10px] px-3 py-1 shadow-sm transition"
                >
                  Bulk Nudge (Slack)
                </button>
              </div>

              {/* List of 4 issues sorted by priority */}
              <div className="flex-1 overflow-y-auto p-5 space-y-4">
                {/* 1. Incorrect Close Date (Critical) */}
                <div className="rounded-xl border border-rose-200 bg-rose-50/10 p-4 space-y-3 text-left">
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-2">
                      <div className="w-3.5 h-3.5 shrink-0" />{" "}
                      {/* Spacer to align with checkboxed cards */}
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
                            setEvents((prev) => [
                              {
                                id: `evt-${Date.now()}`,
                                timestamp: "Just Now",
                                actor: "Kevin Chen (Admin)",
                                isAi: false,
                                action: `Approved Close Date override (${editableCloseDate}) for Acme Deal`,
                                source: "Chorus Transcript",
                                outcome: "Approved",
                              },
                              ...prev,
                            ]);
                          }}
                          className="flex-1 rounded bg-slate-900 hover:bg-slate-850 text-white font-bold text-[10px] py-1.5 shadow transition"
                        >
                          Save & Approve Fix
                        </button>
                        <button
                          onClick={() => {
                            setIncorrectCloseDateStatus("rejected");
                            toast.error("AI suggested close date inference rejected.");
                          }}
                          className="rounded border border-slate-200 bg-white hover:bg-slate-50 font-bold text-[10px] px-3 py-1.5 text-slate-600 transition"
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
                        className="rounded border-rose-300 text-rose-600 focus:ring-rose-500 h-3.5 w-3.5"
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
                    <p className="text-[10px] text-slate-500 leading-relaxed font-semibold pt-1">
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
                        className="rounded bg-slate-900 hover:bg-slate-850 text-white font-bold text-[10px] px-3.5 py-1.5 shadow-sm transition"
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
                        className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 h-3.5 w-3.5"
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
                    <p className="text-[10px] text-slate-500 leading-relaxed font-semibold pt-1">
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
                        className="rounded bg-slate-900 hover:bg-slate-850 text-white font-bold text-[10px] px-3.5 py-1.5 shadow-sm transition"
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
                        className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 h-3.5 w-3.5"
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
                        className="rounded bg-slate-955 hover:bg-slate-850 text-white font-bold text-[10px] px-3.5 py-1.5 shadow-sm transition"
                      >
                        Nudge AE (Slack)
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="px-5 py-4 border-t border-slate-100 bg-slate-50/50 flex items-center justify-between">
                <button
                  onClick={() => setIsFixNowSidebarOpen(false)}
                  className="w-full rounded border border-slate-200 bg-white hover:bg-slate-50 font-bold text-xs py-2.5 text-slate-700 transition shadow-sm"
                >
                  Done Reviewing
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CREATE DATA QUALITY POLICY RIGHT SIDE PANEL */}
      {isPolicyDrawerOpen && (
        <div className="fixed inset-0 z-[60] overflow-hidden">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity animate-fade-in"
            onClick={() => setIsPolicyDrawerOpen(false)}
          />

          <div className="absolute inset-y-0 right-0 pl-10 max-w-full flex">
            <div className="w-screen max-w-2xl bg-white shadow-2xl border-l border-slate-200 flex flex-col justify-between animate-slide-left">
              {/* Header */}
              <div className="px-6 py-4.5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                <div className="space-y-0.5 text-left">
                  <div className="flex items-center gap-3">
                    <h2 className="text-base font-black text-slate-850 flex items-center gap-2 tracking-tight">
                      <Sparkles className="h-4.5 w-4.5 text-indigo-600 animate-pulse" />
                      <span>Create Data Quality Policy</span>
                    </h2>
                  </div>
                  <p className="text-[10px] text-slate-400 font-bold tracking-tight">
                    Rule ID: RULE-042 | Created by: Susmitha | Timestamp: July 21, 2026, 10:30 AM IST
                  </p>
                </div>
                
                <div className="flex items-center gap-3">
                  {/* Status Toggle */}
                  <div className="flex items-center gap-2 bg-white px-3 py-1 rounded-full border border-slate-200 shadow-2xs">
                    <span className="text-xs font-bold text-slate-700">
                      {policyEnabled ? "Active" : "Disabled"}
                    </span>
                    <button
                      type="button"
                      onClick={() => setPolicyEnabled(!policyEnabled)}
                      className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                        policyEnabled ? "bg-emerald-500" : "bg-slate-300"
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                          policyEnabled ? "translate-x-4" : "translate-x-0"
                        }`}
                      />
                    </button>
                  </div>

                  <button
                    onClick={() => setIsPolicyDrawerOpen(false)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition cursor-pointer"
                  >
                    <X className="h-4.5 w-4.5" />
                  </button>
                </div>
              </div>

              {/* Content Area */}
              <div className="flex-1 overflow-y-auto p-6 space-y-6 text-slate-800 text-left bg-slate-50/30">
                {/* Rule / Policy Name */}
                <div className="bg-white p-4.5 rounded-xl border border-slate-200 shadow-2xs space-y-1.5">
                  <label className="text-xs font-black text-slate-800 uppercase tracking-wide block">
                    Policy Name
                  </label>
                  <input
                    type="text"
                    value={policyForm.policyName}
                    onChange={(e) => setPolicyForm({ ...policyForm, policyName: e.target.value })}
                    placeholder="e.g. Decision Maker Required"
                    className="w-full rounded-lg border border-slate-250 p-2.5 text-xs font-bold focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none text-slate-900 bg-white"
                  />
                </div>

                {/* 1. Trigger Condition (Moved below Policy Name) */}
                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                    <h3 className="text-xs font-black uppercase tracking-wider text-slate-750 flex items-center gap-2">
                      <span className="w-5 h-5 rounded-md bg-indigo-50 text-indigo-600 flex items-center justify-center text-[11px]">1</span>
                      <span>Trigger Condition</span>
                    </h3>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold text-slate-650 block">
                      When should this policy run?
                    </label>
                    <select
                      value={policyTriggerCondition}
                      onChange={(e) => setPolicyTriggerCondition(e.target.value)}
                      className="w-full rounded-lg border border-slate-250 p-2.5 text-xs font-semibold focus:ring-1 focus:ring-indigo-500 outline-none text-slate-850 bg-white shadow-2xs cursor-pointer"
                    >
                      <option value="When Deal Stage changes to Proposal Sent">When Deal Stage changes to Proposal Sent</option>
                      <option value="When Deal Stage changes to Negotiation">When Deal Stage changes to Negotiation</option>
                      <option value="When Deal Stage changes to Commit">When Deal Stage changes to Commit</option>
                      <option value="On Opportunity Creation">On Opportunity Creation</option>
                      <option value="On Any Field Change">On Any Field Change</option>
                    </select>
                  </div>
                </div>

                {/* 2. Target Scope */}
                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                    <h3 className="text-xs font-black uppercase tracking-wider text-slate-750 flex items-center gap-2">
                      <span className="w-5 h-5 rounded-md bg-indigo-50 text-indigo-600 flex items-center justify-center text-[11px]">2</span>
                      <span>Target Scope</span>
                    </h3>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[11px] font-bold text-slate-650 block">
                      Scope Filters
                    </label>
                    <div className="p-3 bg-slate-50/80 border border-slate-200 rounded-lg space-y-2">
                      {policyScopeFilters.map((filter, index) => (
                        <div key={index} className="flex items-center gap-2">
                          {index > 0 && <span className="text-[10px] font-black text-slate-400 px-1">AND</span>}
                          <select
                            value={filter.field}
                            onChange={(e) => {
                              const val = e.target.value;
                              setPolicyScopeFilters(prev => prev.map((f, i) => i === index ? { ...f, field: val } : f));
                            }}
                            className="bg-white border border-slate-250 rounded p-1.5 text-xs font-bold text-slate-750 outline-none cursor-pointer"
                          >
                            <option value="Team">Team</option>
                            <option value="Deal Type">Deal Type</option>
                            <option value="Region">Region</option>
                            <option value="Segment">Segment</option>
                          </select>
                          <span className="text-xs text-slate-400 font-bold">is</span>
                          <select
                            value={filter.value}
                            onChange={(e) => {
                              const val = e.target.value;
                              setPolicyScopeFilters(prev => prev.map((f, i) => i === index ? { ...f, value: val } : f));
                            }}
                            className="bg-white border border-slate-250 rounded p-1.5 text-xs font-bold text-slate-750 outline-none cursor-pointer flex-1 max-w-[160px]"
                          >
                            {filter.field === "Team" ? (
                              <>
                                <option value="Enterprise">Enterprise</option>
                                <option value="West Enterprise">West Enterprise</option>
                                <option value="East Enterprise">East Enterprise</option>
                                <option value="Mid-Market">Mid-Market</option>
                              </>
                            ) : (
                              <>
                                <option value="New Business">New Business</option>
                                <option value="Expansion">Expansion</option>
                                <option value="Renewal">Renewal</option>
                              </>
                            )}
                          </select>
                          {index > 0 && (
                            <button
                              type="button"
                              onClick={() => setPolicyScopeFilters(prev => prev.filter((_, i) => i !== index))}
                              className="text-slate-400 hover:text-rose-600 font-bold text-xs p-1"
                            >
                              ✕
                            </button>
                          )}
                        </div>
                      ))}
                      
                      <button
                        type="button"
                        onClick={() => setPolicyScopeFilters(prev => [...prev, { field: "Region", operator: "is", value: "North America" }])}
                        className="text-[10px] font-extrabold text-indigo-600 hover:text-indigo-800 bg-white border border-indigo-200 hover:bg-indigo-50/50 rounded px-2.5 py-1 transition cursor-pointer mt-1"
                      >
                        + Add filter
                      </button>
                    </div>
                  </div>
                </div>

                {/* 3. Object & Intelligent Field Configuration */}
                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs space-y-4">
                  <div className="flex flex-col border-b border-slate-100 pb-2.5 space-y-1">
                    <h3 className="text-xs font-black uppercase tracking-wider text-slate-750 flex items-center gap-2">
                      <span className="w-5 h-5 rounded-md bg-indigo-50 text-indigo-600 flex items-center justify-center text-[11px]">3</span>
                      <span>Target Object & Intelligent Field Configuration</span>
                    </h3>
                    <p className="text-[11px] text-slate-400 font-medium pl-7">
                      Select which fields are needed
                    </p>
                  </div>

                  {/* Target Object & Field Selector */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[11px] font-bold text-slate-650 block">
                        Target Object
                      </label>
                      <select
                        value={policyTargetObject}
                        onChange={(e) => setPolicyTargetObject(e.target.value)}
                        className="w-full rounded-lg border border-slate-250 p-2 text-xs font-semibold focus:ring-1 focus:ring-indigo-500 outline-none text-slate-850 bg-white shadow-2xs cursor-pointer"
                      >
                        <option value="Opportunity">Opportunity</option>
                        <option value="Account">Account</option>
                        <option value="Lead">Lead</option>
                        <option value="Contact">Contact</option>
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[11px] font-bold text-slate-650 block">
                        Target Field
                      </label>
                      <select
                        value={policyTargetField}
                        onChange={(e) => setPolicyTargetField(e.target.value)}
                        className="w-full rounded-lg border border-slate-250 p-2 text-xs font-semibold focus:ring-1 focus:ring-indigo-500 outline-none text-slate-850 bg-white shadow-2xs cursor-pointer"
                      >
                        <option value="Decision Maker">Decision Maker</option>
                        <option value="Close Date">Close Date</option>
                        <option value="Next Step">Next Step</option>
                        <option value="Economic Buyer">Economic Buyer</option>
                        <option value="Champion">Champion</option>
                        <option value="Competitor">Competitor</option>
                        <option value="Amount">Deal Amount</option>
                      </select>
                    </div>
                  </div>

                  {/* Rule Type Selector */}
                  <div className="space-y-2 pt-3 border-t border-slate-100">
                    <label className="text-[11px] font-bold text-slate-700 block">
                      Rule Type
                    </label>
                    <div className="flex bg-slate-100 p-1 rounded-lg border border-slate-200 gap-1 max-w-xs">
                      <button
                        type="button"
                        onClick={() => {
                          setPolicyIsMandatory(true);
                          setPolicySeverity("Critical");
                          setPolicyAgentAutonomy("suggest_only");
                        }}
                        className={`flex-1 py-1.5 text-xs font-bold rounded-md transition cursor-pointer text-center ${
                          policyIsMandatory
                            ? "bg-indigo-600 text-white shadow-2xs font-black"
                            : "text-slate-600 hover:text-slate-900 hover:bg-slate-200/50"
                        }`}
                      >
                        Hard Rule
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setPolicyIsMandatory(false);
                          setPolicySeverity("Medium");
                        }}
                        className={`flex-1 py-1.5 text-xs font-bold rounded-md transition cursor-pointer text-center ${
                          !policyIsMandatory
                            ? "bg-slate-800 text-white shadow-2xs font-black"
                            : "text-slate-600 hover:text-slate-900 hover:bg-slate-200/50"
                        }`}
                      >
                        Soft Rule
                      </button>
                    </div>
                  </div>

                  {/* Intelligent Field Checkbox */}
                  <div className="space-y-3 pt-3 border-t border-slate-100">
                    <label className="flex items-center gap-2.5 cursor-pointer bg-indigo-50/50 p-3 rounded-xl border border-indigo-200 text-xs font-bold text-indigo-950 hover:bg-indigo-50 transition">
                      <input
                        type="checkbox"
                        checked={evaluationEngine === "agentic"}
                        onChange={(e) => setEvaluationEngine(e.target.checked ? "agentic" : "deterministic")}
                        className="rounded border-indigo-300 text-indigo-600 focus:ring-indigo-500 h-4 w-4 cursor-pointer"
                      />
                      <Sparkles className="h-4 w-4 text-indigo-600 shrink-0" />
                      <span>Make {policyTargetField} field intelligent</span>
                    </label>

                    {/* When Agentic is selected -> Prompt & Sources */}
                    {evaluationEngine === "agentic" && (
                      <div className="space-y-4 pt-2 animate-fade-in">
                        {/* AI Instruction / Prompt */}
                        <div className="space-y-1.5">
                          <label className="text-[11px] font-bold text-slate-700 block">
                            AI Instruction / Prompt
                          </label>
                          <textarea
                            rows={3}
                            value={policyForm.prompt}
                            onChange={(e) => setPolicyForm({ ...policyForm, prompt: e.target.value })}
                            placeholder="e.g. Analyze recent call transcripts and email threads associated with this Opportunity to determine if a primary Decision Maker has been explicitly identified and their role confirmed."
                            className="w-full rounded-lg border border-slate-250 p-2.5 text-xs font-semibold focus:ring-1 focus:ring-indigo-500 outline-none text-slate-850 bg-white shadow-2xs resize-none leading-relaxed"
                          />
                        </div>

                        {/* Sources Checklist */}
                        <div className="space-y-2">
                          <label className="text-[11px] font-bold text-slate-700 block">
                            Sources
                          </label>
                          <div className="grid grid-cols-2 gap-2.5 p-3 bg-slate-50/80 rounded-lg border border-slate-200">
                            {[
                              { key: "emails", label: "Emails" },
                              { key: "meetingTranscripts", label: "Meeting Transcripts" },
                              { key: "callTranscripts", label: "Call transcripts" },
                              { key: "webResearch", label: "Web research" },
                            ].map((src) => (
                              <label key={src.key} className="flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-750">
                                <input
                                  type="checkbox"
                                  checked={(policySources as any)[src.key]}
                                  onChange={(e) =>
                                    setPolicySources((prev) => ({ ...prev, [src.key]: e.target.checked }))
                                  }
                                  className="rounded border-slate-350 text-indigo-600 focus:ring-indigo-500 h-4 w-4 cursor-pointer"
                                />
                                <span>{src.label}</span>
                              </label>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* 4. Agent Autonomy & Safety */}
                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                    <h3 className="text-xs font-black uppercase tracking-wider text-slate-750 flex items-center gap-2">
                      <span className="w-5 h-5 rounded-md bg-indigo-50 text-indigo-600 flex items-center justify-center text-[11px]">4</span>
                      <span>Agent Autonomy Level</span>
                    </h3>
                  </div>

                  {/* Critical Field Question (Yes/No) */}
                  <div className="space-y-2 pb-3 border-b border-slate-100">
                    <label className="text-xs font-bold text-slate-800 block leading-snug">
                      Is this a critical field that impacts any forecasts / high stakes workflows?
                    </label>
                    <div className="flex bg-slate-100 p-1 rounded-lg border border-slate-200 gap-1 max-w-[180px]">
                      <button
                        type="button"
                        onClick={() => {
                          setPolicySeverity("Critical");
                          setPolicyAgentAutonomy("suggest_only");
                        }}
                        className={`flex-1 py-1 text-xs font-bold rounded-md transition cursor-pointer text-center ${
                          policySeverity === "Critical"
                            ? "bg-indigo-600 text-white shadow-2xs font-black"
                            : "text-slate-600 hover:text-slate-900 hover:bg-slate-200/50"
                        }`}
                      >
                        Yes
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setPolicySeverity("Medium");
                        }}
                        className={`flex-1 py-1 text-xs font-bold rounded-md transition cursor-pointer text-center ${
                          policySeverity !== "Critical"
                            ? "bg-slate-800 text-white shadow-2xs font-black"
                            : "text-slate-600 hover:text-slate-900 hover:bg-slate-200/50"
                        }`}
                      >
                        No
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    <label className="flex items-start gap-2.5 cursor-pointer text-xs">
                      <input
                        type="radio"
                        name="allowedAutonomy"
                        checked={policyAgentAutonomy === "suggest_only"}
                        onChange={() => setPolicyAgentAutonomy("suggest_only")}
                        className="mt-0.5 border-slate-350 text-indigo-600 focus:ring-indigo-500 h-4 w-4 cursor-pointer"
                      />
                      <div>
                        <span className="font-extrabold text-slate-900 block">Suggest Only</span>
                        <span className="text-[10px] text-slate-500 font-semibold block">Only recommends updates; requires manual action by rep</span>
                      </div>
                    </label>
                    
                    <label className={`flex items-start gap-2.5 text-xs ${policySeverity === "Critical" ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}>
                      <input
                        type="radio"
                        name="allowedAutonomy"
                        disabled={policySeverity === "Critical"}
                        checked={policyAgentAutonomy === "hybrid"}
                        onChange={() => setPolicyAgentAutonomy("hybrid")}
                        className="mt-0.5 border-slate-350 text-indigo-600 focus:ring-indigo-500 h-4 w-4 cursor-pointer disabled:cursor-not-allowed"
                      />
                      <div>
                        <span className="font-extrabold text-slate-900 block flex items-center gap-1.5">
                          Hybrid
                          {policySeverity === "Critical" && (
                            <span className="text-[9.5px] font-bold text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded border border-rose-200">
                              Disabled for Critical
                            </span>
                          )}
                        </span>
                        <span className="text-[10px] text-slate-500 font-semibold block">(Autofix if confidence is high, else asks for human approval)</span>
                      </div>
                    </label>
                  </div>

                  <div className="mt-3 text-[11px] text-amber-900 bg-amber-50/90 border border-amber-250 p-3 rounded-lg font-medium flex items-start gap-2 leading-relaxed">
                    <span className="shrink-0 text-sm">💡</span>
                    <span>
                      For safety, Critical rules cannot be auto-fixed by AI. It's recommended to keep critical fields in suggest only mode.
                    </span>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="px-6 py-4 border-t border-slate-100 bg-white flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsPolicyDrawerOpen(false)}
                  className="rounded-lg border border-slate-250 bg-white hover:bg-slate-50 font-bold text-xs px-5 py-2.5 text-slate-700 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    handleSavePolicy(true);
                    toast.success("Data Quality Policy created and activated successfully!");
                    setIsPolicyDrawerOpen(false);
                  }}
                  className="rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs px-6 py-2.5 shadow-sm transition cursor-pointer"
                >
                  Save Policy
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* AI COPILOT RESOLVE & PREVENT MODAL */}
      {isFixCopilotModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto text-slate-200 font-sans">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-slate-950/80 backdrop-blur-md transition-opacity animate-fade-in"
            onClick={() => setIsFixCopilotModalOpen(false)}
          />

          {/* Modal Container */}
          <div className="flex min-h-screen items-center justify-center p-4 md:p-6">
            <div className="relative bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl shadow-2xl flex flex-col overflow-hidden animate-scale-up z-10 text-left">
              {/* Header */}
              <div className="px-6 py-5 border-b border-slate-800 bg-slate-950/50 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-indigo-650/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400 shadow-md shadow-indigo-600/10">
                    <Sparkles className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-sm font-black text-white tracking-tight">
                      AI Copilot: Resolve & Prevent
                    </h2>
                    <p className="text-[11px] text-slate-400 font-medium">
                      Establish automated policies to instantly resolve current forecast mismatches
                      and prevent future data drift.
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setIsFixCopilotModalOpen(false)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white transition cursor-pointer"
                >
                  <X className="h-4.5 w-4.5" />
                </button>
              </div>

              {/* Body */}
              <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto bg-slate-900/50">
                {/* Top Section: The Fork in the Road */}
                <div className="space-y-3">
                  <label className="text-[10px] font-black uppercase tracking-wider text-slate-450 block">
                    Select Core Governance Strategy
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Card 1: Intelligent Field */}
                    <button
                      onClick={() => setCopilotSelectedFixType("intelligent")}
                      className={`text-left p-4 rounded-xl border transition flex flex-col justify-between gap-3 relative cursor-pointer ${
                        copilotSelectedFixType === "intelligent"
                          ? "border-indigo-500 bg-indigo-950/15 ring-1 ring-indigo-500 shadow-lg shadow-indigo-500/5"
                          : "border-slate-800 bg-slate-950/40 hover:bg-slate-950/60"
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-black text-white flex items-center gap-1.5">
                            <span>🧠</span> Intelligent Field
                          </span>
                          <span className="text-[9px] font-black uppercase text-indigo-400 tracking-wider">
                            Always-On
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400 font-medium leading-relaxed font-sans">
                          AI continuously reads sources to keep a field perfectly accurate.
                        </p>
                      </div>

                      {/* Selected dot indicator */}
                      <div className="absolute top-4 right-4 flex items-center justify-center">
                        <div
                          className={`h-4.5 w-4.5 rounded-full border flex items-center justify-center ${
                            copilotSelectedFixType === "intelligent"
                              ? "border-indigo-500 bg-indigo-500"
                              : "border-slate-700"
                          }`}
                        >
                          {copilotSelectedFixType === "intelligent" && (
                            <Check className="h-3 w-3 text-white font-black" />
                          )}
                        </div>
                      </div>
                    </button>

                    {/* Card 2: Stage Gate Rule */}
                    <button
                      onClick={() => setCopilotSelectedFixType("stage_gate")}
                      className={`text-left p-4 rounded-xl border transition flex flex-col justify-between gap-3 relative cursor-pointer ${
                        copilotSelectedFixType === "stage_gate"
                          ? "border-indigo-500 bg-indigo-950/15 ring-1 ring-indigo-500 shadow-lg shadow-indigo-500/5"
                          : "border-slate-800 bg-slate-950/40 hover:bg-slate-950/60"
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-black text-white flex items-center gap-1.5">
                            <span>🛑</span> Stage Gate Rule
                          </span>
                          <span className="text-[9px] font-black uppercase text-indigo-400 tracking-wider">
                            Condition-Based
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400 font-medium leading-relaxed font-sans">
                          Enforce data formatting when a deal hits a specific stage.
                        </p>
                      </div>

                      {/* Selected dot indicator */}
                      <div className="absolute top-4 right-4 flex items-center justify-center">
                        <div
                          className={`h-4.5 w-4.5 rounded-full border flex items-center justify-center ${
                            copilotSelectedFixType === "stage_gate"
                              ? "border-indigo-500 bg-indigo-500"
                              : "border-slate-700"
                          }`}
                        >
                          {copilotSelectedFixType === "stage_gate" && (
                            <Check className="h-3 w-3 text-white font-black" />
                          )}
                        </div>
                      </div>
                    </button>
                  </div>
                </div>

                {/* Middle Section: Configuring the Fix for the 2 Close Date Deals */}
                <div
                  className={`p-5 rounded-xl border transition-all duration-300 space-y-4 ${
                    copilotSelectedFixType === "intelligent"
                      ? "border-indigo-500/40 bg-indigo-950/10"
                      : "border-slate-800 bg-slate-950/20 opacity-75"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <span className="text-[10px] font-black uppercase tracking-wider text-indigo-400 block">
                        Intelligent Field Policy Setup
                      </span>
                      <span className="text-[11px] text-slate-350 font-bold">
                        Resolves: 2 'Commit' Close Date Mismatches
                      </span>
                    </div>
                    {copilotSelectedFixType === "intelligent" && (
                      <span className="text-[9px] font-black bg-indigo-500/25 text-indigo-300 px-2 py-0.5 rounded border border-indigo-500/30">
                        Editing Active Strategy
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Target Field Dropdown */}
                    <div className="space-y-1 text-left">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                        Target CRM Field
                      </label>
                      <select
                        value={copilotTargetField}
                        onChange={(e) => setCopilotTargetField(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      >
                        <option value="Close Date">Close Date</option>
                        <option value="Deal Amount">Deal Amount</option>
                        <option value="Next Step">Next Step</option>
                        <option value="Economic Buyer">Economic Buyer</option>
                      </select>
                    </div>

                    {/* Data Sources Checkboxes */}
                    <div className="space-y-1.5 text-left">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                        Unstructured Sources
                      </label>
                      <div className="flex items-center gap-4 py-2 text-xs">
                        <label className="flex items-center gap-2 font-bold text-slate-350 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={copilotSources.gongTranscripts}
                            onChange={(e) =>
                              setCopilotSources({
                                ...copilotSources,
                                gongTranscripts: e.target.checked,
                              })
                            }
                            className="rounded border-slate-700 bg-slate-950 text-indigo-600 focus:ring-0"
                          />
                          <span>Gong Transcripts</span>
                        </label>
                        <label className="flex items-center gap-2 font-bold text-slate-350 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={copilotSources.gmailThreads}
                            onChange={(e) =>
                              setCopilotSources({
                                ...copilotSources,
                                gmailThreads: e.target.checked,
                              })
                            }
                            className="rounded border-slate-700 bg-slate-950 text-indigo-600 focus:ring-0"
                          />
                          <span>Gmail Threads</span>
                        </label>
                      </div>
                    </div>
                  </div>

                  {/* Agent Prompt */}
                  <div className="space-y-1 text-left">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                      AI Extraction Instruction (Agent Prompt)
                    </label>
                    <textarea
                      value={copilotAgentPrompt}
                      onChange={(e) => setCopilotAgentPrompt(e.target.value)}
                      rows={2}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono"
                    />
                  </div>

                  {/* Agent Autonomy */}
                  <div className="space-y-1.5 text-left">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                      Agent Execution Autonomy
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {[
                        {
                          id: "hybrid",
                          title: "Hybrid (Recommended)",
                          desc: "Auto-update on high confidence, else recommend",
                        },
                        {
                          id: "auto",
                          title: "Fully Automated",
                          desc: "Direct CRM updates",
                        },
                        {
                          id: "manual",
                          title: "Manual Verification",
                          desc: "Always present a draft card",
                        },
                      ].map((opt) => {
                        const isSel = copilotAgentAutonomy === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setCopilotAgentAutonomy(opt.id)}
                            className={`text-left p-2.5 rounded-lg border text-xs flex flex-col justify-between transition cursor-pointer ${
                              isSel
                                ? "border-indigo-500 bg-indigo-950/20"
                                : "border-slate-800 bg-slate-950/45 hover:bg-slate-950/65"
                            }`}
                          >
                            <span className="font-extrabold text-white text-[11px] block">
                              {opt.title}
                            </span>
                            <span className="text-[9px] text-slate-400 block font-medium mt-1 leading-normal">
                              {opt.desc}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Divider */}
                <div className="relative flex py-2 items-center">
                  <div className="flex-grow border-t border-slate-800"></div>
                  <span className="flex-shrink mx-4 text-[10px] font-black uppercase tracking-widest text-slate-500 bg-slate-900 px-2 rounded">
                    AND
                  </span>
                  <div className="flex-grow border-t border-slate-800"></div>
                </div>

                {/* Bottom Section: Configuring the Fix for the 1 Next Step Deal */}
                <div
                  className={`p-5 rounded-xl border transition-all duration-300 space-y-4 ${
                    copilotSelectedFixType === "stage_gate"
                      ? "border-indigo-500/40 bg-indigo-950/10"
                      : "border-slate-800 bg-slate-950/10"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <span className="text-[10px] font-black uppercase tracking-wider text-amber-400 block">
                        Stage Gate Rule Setup
                      </span>
                      <span className="text-[11px] text-slate-350 font-bold">
                        Resolves: 1 'Negotiation' Next Step Gibberish
                      </span>
                    </div>
                    {copilotSelectedFixType === "stage_gate" && (
                      <span className="text-[9px] font-black bg-amber-500/25 text-amber-300 px-2 py-0.5 rounded border border-amber-500/30">
                        Editing Active Strategy
                      </span>
                    )}
                  </div>

                  {/* Condition Builder row */}
                  <div className="space-y-1.5 text-left">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                      Enforcement Trigger (Condition)
                    </label>
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="bg-slate-950 border border-slate-850 text-indigo-400 font-extrabold px-3 py-2 rounded-lg">
                        IF
                      </span>
                      <div className="bg-slate-950 border border-slate-800 text-slate-200 font-bold px-3 py-2 rounded-lg flex items-center gap-2">
                        <span className="text-slate-450">Deal Stage =</span>
                        <span className="text-white font-extrabold">Negotiation</span>
                      </div>
                      <span className="bg-slate-950 border border-slate-850 text-indigo-400 font-extrabold px-3 py-2 rounded-lg">
                        AND
                      </span>
                      <div className="bg-slate-950 border border-slate-800 text-slate-200 font-bold px-3 py-2 rounded-lg flex items-center gap-2">
                        <span className="text-slate-450">Meeting is</span>
                        <span className="text-white font-extrabold">Logged</span>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Target Field Dropdown */}
                    <div className="space-y-1 text-left">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                        Target CRM Field
                      </label>
                      <select
                        value={copilotNextStepTargetField}
                        onChange={(e) => setCopilotNextStepTargetField(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      >
                        <option value="Next Step">Next Step</option>
                        <option value="Close Date">Close Date</option>
                        <option value="Competitor">Competitor</option>
                      </select>
                    </div>

                    {/* Enforcement Level Radio Buttons */}
                    <div className="space-y-1 text-left">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                        Enforcement Level
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setCopilotEnforcementLevel("soft-rule")}
                          className={`p-2.5 rounded-lg border text-xs text-left flex flex-col justify-between transition cursor-pointer ${
                            copilotEnforcementLevel === "soft-rule"
                              ? "border-amber-500 bg-amber-950/10"
                              : "border-slate-800 bg-slate-950/40 hover:bg-slate-950/60"
                          }`}
                        >
                          <span className="font-extrabold text-white text-[11px] block">
                            Soft Rule
                          </span>
                          <span className="text-[9px] text-slate-400 block leading-normal mt-0.5">
                            Nudge AE & Auto-Fill
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setCopilotEnforcementLevel("hard-block")}
                          className={`p-2.5 rounded-lg border text-xs text-left flex flex-col justify-between transition cursor-pointer ${
                            copilotEnforcementLevel === "hard-block"
                              ? "border-indigo-500 bg-indigo-950/10"
                              : "border-slate-800 bg-slate-950/40 hover:bg-slate-950/60"
                          }`}
                        >
                          <span className="font-extrabold text-slate-300 text-[11px] block">
                            Hard Block
                          </span>
                          <span className="text-[9px] text-slate-500 block leading-normal mt-0.5">
                            Lock stage transitions
                          </span>
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Agent Prompt for Next Step */}
                  <div className="space-y-1 text-left">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                      AI Extraction Instruction (Agent Prompt)
                    </label>
                    <textarea
                      value={copilotNextStepPrompt}
                      onChange={(e) => setCopilotNextStepPrompt(e.target.value)}
                      rows={2}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono"
                    />
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="px-6 py-4.5 border-t border-slate-800 bg-slate-950/50 flex items-center justify-between">
                <div className="text-[10px] font-semibold text-slate-450">
                  Secures <span className="text-white font-extrabold">$32M</span> in forecast
                  commitments
                </div>
                <div className="flex gap-2.5">
                  <button
                    onClick={() => setIsFixCopilotModalOpen(false)}
                    className="rounded-lg border border-slate-800 bg-slate-950 text-slate-400 hover:text-white hover:bg-slate-800 font-bold text-xs px-4 py-2 transition cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    disabled={isSavingCopilotPolicies}
                    onClick={() => {
                      setIsSavingCopilotPolicies(true);
                      setTimeout(() => {
                        setIsSavingCopilotPolicies(false);
                        setAreCopilotPoliciesSaved(true);
                        setIsFixCopilotModalOpen(false);
                        toast.success(
                          "✨ Policies saved! Close dates updated for 2 deals and Next Step extracted for 1 deal.",
                          {
                            duration: 4000,
                          },
                        );
                      }, 1200);
                    }}
                    className="rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs px-4.5 py-2 flex items-center gap-1.5 shadow transition cursor-pointer disabled:opacity-50 animate-pulse"
                  >
                    {isSavingCopilotPolicies ? (
                      <>
                        <div className="h-3.5 w-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        <span>Saving policies...</span>
                      </>
                    ) : (
                      <>
                        <span>Save Policies & Update Records</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* AI FORECAST AUDIT COPILOT MODAL */}
      {isCopilotDrawerOpen && (
        <div className={`fixed inset-0 z-50 overflow-hidden text-slate-800 font-sans ${
          copilotViewMode === "modal" ? "flex items-center justify-center p-4 sm:p-6" : ""
        }`}>
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm transition-opacity animate-fade-in"
            onClick={() => setIsCopilotDrawerOpen(false)}
          />

          <div className={
            copilotViewMode === "modal"
              ? "relative w-full max-w-xl bg-white border border-slate-200 rounded-2xl shadow-2xl flex flex-col justify-between animate-scale-up max-h-[90vh] overflow-hidden z-10"
              : "absolute inset-y-0 right-0 w-full max-w-lg bg-white border-l border-slate-200 shadow-2xl flex flex-col justify-between animate-slide-left h-full overflow-hidden z-10"
          }>
            {/* Header */}
            <div className="px-5 py-4 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-md shadow-indigo-600/15">
                  <Sparkles className="h-4.5 w-4.5" />
                </div>
                <div className="text-left">
                  <h2 className="text-sm font-black text-slate-900 tracking-tight font-sans">
                    AI Forecast Copilot
                  </h2>
                  <span className="text-[10px] text-indigo-600 font-extrabold tracking-wide uppercase flex items-center gap-1 font-sans">
                    <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                    Active Audit Session
                  </span>
                </div>
              </div>
              <button
                onClick={() => setIsCopilotDrawerOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition cursor-pointer"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            {/* Chat Messages Body */}
            <div className="flex-1 overflow-y-auto p-5 space-y-5 bg-white">
              {/* --- GREET STATE --- */}
              {copilotChatState !== "fix" && (
                <div className="space-y-4">
                  {/* Message 1: Greeting */}
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-indigo-600 shrink-0 flex items-center justify-center text-white font-extrabold text-[10px] shadow">
                      🤖
                    </div>
                    <div className="bg-slate-50 border border-slate-200 rounded-2xl rounded-tl-none p-4 shadow-sm text-left max-w-[88%] space-y-2">
                      <p className="text-xs font-semibold text-slate-800 leading-relaxed font-sans">
                        Hello Kevin 👋 I've finished analyzing the CRM data behind this forecast.
                      </p>
                      <p className="text-[11px] text-slate-500 leading-relaxed font-sans font-medium">
                        Forecast Confidence: <span className="text-indigo-650 font-bold">83%</span>. I found <span className="text-rose-600 font-bold">3 critical data quality issues</span> that could potentially impact <span className="font-extrabold text-slate-850">$0.8M</span> of forecasted revenue. Would you like me to explain what's driving these issues?
                      </p>
                    </div>
                  </div>

                  {copilotChatState === "greet" && (
                    <div className="pl-11 flex justify-start gap-2.5">
                      <button
                        onClick={() => setCopilotChatState("explain")}
                        className="px-4.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs rounded-xl shadow-sm transition active:scale-[0.97] cursor-pointer"
                      >
                        Yes, explain issues
                      </button>
                      <button
                        onClick={() => {
                          setCopilotChatState("fix");
                          setCopilotStep(1);
                        }}
                        className="px-4 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-extrabold text-xs rounded-xl shadow-2xs transition active:scale-[0.97] cursor-pointer"
                      >
                        Fix issues
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* --- EXPLAIN STATE --- */}
              {(copilotChatState === "explain" || copilotChatState === "prioritize") && (
                <div className="space-y-4">
                  {/* User Bubble */}
                  <div className="flex justify-end pr-1 text-left">
                    <div className="bg-indigo-600 text-white rounded-2xl rounded-tr-none px-4 py-2.5 shadow-2xs max-w-[80%] text-xs font-extrabold font-sans">
                      Yes, explain issues
                    </div>
                  </div>

                  {/* Agent Bubble */}
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-indigo-600 shrink-0 flex items-center justify-center text-white font-extrabold text-[10px] shadow">
                      🤖
                    </div>
                    <div className="bg-slate-50 border border-slate-200 rounded-2xl rounded-tl-none p-4 shadow-sm text-left max-w-[88%] space-y-2">
                      <p className="text-xs font-bold text-slate-800 leading-relaxed font-sans">
                        Here's what I found:
                      </p>
                      <ul className="text-[11px] text-slate-650 leading-relaxed font-sans font-semibold list-disc pl-4 space-y-1">
                        <li>80% of the impacted revenue comes from Enterprise Expansion opportunities.</li>
                        <li>2 of the 3 affected opportunities belong to the West Enterprise team.</li>
                        <li>The most common issue is Incorrect Close Date in all 2 of the deals.</li>
                      </ul>
                    </div>
                  </div>

                  {copilotChatState === "explain" && (
                    <div className="pl-11 flex justify-start">
                      <button
                        onClick={() => setCopilotChatState("prioritize")}
                        className="px-4.5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs rounded-xl shadow-sm transition active:scale-[0.97] cursor-pointer"
                      >
                        Show Impacted Opportunities
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* --- PRIORITIZE STATE --- */}
              {copilotChatState === "prioritize" && (
                <div className="space-y-4">
                  {/* User Bubble */}
                  <div className="flex justify-end pr-1 text-left">
                    <div className="bg-indigo-600 text-white rounded-2xl rounded-tr-none px-4 py-2.5 shadow-2xs max-w-[80%] text-xs font-extrabold font-sans">
                      Show Impacted Opportunities
                    </div>
                  </div>

                  {/* Agent Bubble */}
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-indigo-600 shrink-0 flex items-center justify-center text-white font-extrabold text-[10px] shadow">
                      🤖
                    </div>
                    <div className="bg-slate-50 border border-slate-200 rounded-2xl rounded-tl-none p-4 shadow-sm text-left max-w-[88%] space-y-3 w-full">
                      <p className="text-xs font-semibold text-slate-700 leading-relaxed font-sans">
                        I've prioritized the affected opportunities by forecast impact.
                      </p>
                      
                      <p className="font-extrabold text-slate-900 border-b border-slate-100 pb-1 text-xs">Here's the breakdown:</p>
                      
                      <div className="space-y-2.5 text-[11px] pt-1">
                        <div className="flex items-start gap-2">
                          <span className="text-xs mt-0.5">🔴</span>
                          <div>
                            <span className="font-extrabold text-slate-800 block">Acme Corp</span>
                            <span className="text-[10px] text-slate-400 block font-bold">Incorrect Close Date</span>
                            <span className="text-[10px] text-rose-600 block font-black">Forecast Impact: $420K</span>
                          </div>
                        </div>
                        
                        <div className="flex items-start gap-2">
                          <span className="text-xs mt-0.5">🔴</span>
                          <div>
                            <span className="font-extrabold text-slate-800 block">Stripe</span>
                            <span className="text-[10px] text-slate-400 block font-bold">Missing Next Step</span>
                            <span className="text-[10px] text-rose-600 block font-black">Forecast Impact: $260K</span>
                          </div>
                        </div>
                        
                        <div className="flex items-start gap-2">
                          <span className="text-xs mt-0.5">🟠</span>
                          <div>
                            <span className="font-extrabold text-slate-800 block">Adobe</span>
                            <span className="text-[10px] text-slate-400 block font-bold">Missing Economic Buyer</span>
                            <span className="text-[10px] text-amber-600 block font-black">Forecast Impact: $120K</span>
                          </div>
                        </div>
                      </div>

                      <p className="font-bold text-slate-800 pt-2 border-t border-slate-100/80">Would you like to review and fix these?</p>
                    </div>
                  </div>

                  <div className="pl-11 flex justify-start">
                    <button
                      onClick={() => {
                        setCopilotChatState("fix");
                        setCopilotStep(1);
                      }}
                      className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs rounded-xl shadow-sm transition active:scale-[0.97] cursor-pointer"
                    >
                      Yes
                    </button>
                  </div>
                </div>
              )}

              {/* --- FIX STATE (EXISTING CARDS / FLOW) --- */}
              {copilotChatState === "fix" && copilotStep >= 1 && (
                <div className="flex items-start gap-3 animate-fade-in font-sans text-left">
                  <div className="w-8 h-8 rounded-lg bg-indigo-600 shrink-0 flex items-center justify-center text-white font-extrabold text-[10px]">
                    🤖
                  </div>
                  <div className="bg-slate-50 border border-slate-200 rounded-2xl rounded-tl-none p-4 shadow-sm text-left max-w-[88%] space-y-3.5 w-full">
                    <p className="text-xs font-bold text-slate-800 leading-relaxed">
                      Here is the critical data issue regarding{" "}
                      <strong className="text-slate-900">Verizon Global</strong>. Let's resolve it
                      first:
                    </p>

                    {/* Verizon Card */}
                    <div
                      className={`bg-white border rounded-xl p-4.5 space-y-3.5 shadow-xs text-left transition-all ${issue1Action ? "border-emerald-250 bg-emerald-50/5" : "border-slate-200"}`}
                    >
                      <div className="flex justify-between items-start gap-3">
                        <div className="space-y-0.5">
                          <span className="font-black text-slate-900 text-sm block">
                            Verizon Global Expansion
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <span className="text-[9px] font-black text-rose-600 bg-rose-50 px-2 py-0.5 rounded border border-rose-100 uppercase tracking-wide">
                            Critical
                          </span>
                          <span className="text-[9px] font-black text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100 uppercase tracking-wide flex items-center gap-0.5">
                            <Sparkles className="h-2.5 w-2.5 text-emerald-600 animate-pulse" />
                            98% Conf
                          </span>
                        </div>
                      </div>

                      <hr className="border-slate-100" />

                      <div className="space-y-3">
                        <div className="flex items-center justify-between text-xs font-bold text-slate-800">
                          <span>Issue: Inaccurate Close Date</span>
                          <a
                            href="/crm/record-verizon-close-date"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-0.5 text-[10px] font-bold text-indigo-650 hover:text-indigo-850 hover:underline transition"
                          >
                            View CRM Record <ExternalLink className="h-2.5 w-2.5" />
                          </a>
                        </div>

                        {/* Comparison Row */}
                        <div className="grid grid-cols-7 items-center gap-2 bg-slate-50/50 p-2.5 rounded-lg border border-slate-100 text-center">
                          <div className="col-span-3 text-left space-y-0.5 pl-1">
                            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">
                              Current CRM Date
                            </span>
                            {isVerizonCurrentEditing ? (
                              <div className="flex items-center gap-1 mt-0.5">
                                <input
                                  type="text"
                                  value={verizonCurrentEditValue}
                                  onChange={(e) => setVerizonCurrentEditValue(e.target.value)}
                                  className="text-xs font-bold text-slate-800 bg-slate-100 px-1 py-0.5 border border-slate-300 rounded outline-none max-w-[90px]"
                                />
                                <button
                                  onClick={() => {
                                    setVerizonCurrentDate(verizonCurrentEditValue);
                                    setEventLogs(prev => [
                                      {
                                        id: `evt-${Date.now()}`,
                                        updateType: "Update",
                                        objectName: "Opportunity",
                                        field: "Close Date",
                                        before: verizonCurrentDate,
                                        after: verizonCurrentEditValue,
                                        actorType: "Human",
                                        actorName: "Kevin Chen",
                                        ruleId: "manual-update",
                                        issueId: "none",
                                        timestamp: "Just now",
                                        source: "Copilot Inline Editor",
                                        dealName: "Verizon Global Expansion",
                                      },
                                      ...prev
                                    ]);
                                    setIsVerizonCurrentEditing(false);
                                    toast.success("CRM Close Date field updated and saved!");
                                  }}
                                  className="text-emerald-700 hover:text-emerald-900 font-extrabold text-xs cursor-pointer"
                                  title="Save CRM Field"
                                >
                                  ✓
                                </button>
                                <button
                                  onClick={() => {
                                    setVerizonCurrentEditValue(verizonCurrentDate);
                                    setIsVerizonCurrentEditing(false);
                                  }}
                                  className="text-rose-600 hover:text-rose-800 font-extrabold text-xs cursor-pointer"
                                  title="Cancel"
                                >
                                  ✕
                                </button>
                              </div>
                            ) : (
                              <div className="flex items-center gap-1.5 mt-0.5">
                                <span className="text-xs font-bold text-slate-850 line-through decoration-slate-300">
                                  {verizonCurrentDate}
                                </span>
                              </div>
                            )}
                          </div>
                          
                          <div className="col-span-1 flex justify-center text-slate-400 font-bold">
                            &rarr;
                          </div>

                          <div className="col-span-3 text-left space-y-0.5 pl-1">
                            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">
                              Proposed Date
                            </span>
                            {isVerizonEditing ? (
                              <div className="flex items-center gap-1 mt-0.5">
                                <input
                                  type="text"
                                  value={verizonEditValue}
                                  onChange={(e) => setVerizonEditValue(e.target.value)}
                                  className="text-xs font-bold text-emerald-700 bg-emerald-50 px-1 py-0.5 border border-emerald-300 rounded outline-none max-w-[90px]"
                                />
                                <button
                                  onClick={() => {
                                    setVerizonProposedDate(verizonEditValue);
                                    setIsVerizonEditing(false);
                                    toast.success("Proposed date updated!");
                                  }}
                                  className="text-emerald-700 hover:text-emerald-900 font-extrabold text-xs cursor-pointer"
                                  title="Save"
                                >
                                  ✓
                                </button>
                                <button
                                  onClick={() => {
                                    setVerizonEditValue(verizonProposedDate);
                                    setIsVerizonEditing(false);
                                  }}
                                  className="text-rose-600 hover:text-rose-800 font-extrabold text-xs cursor-pointer"
                                  title="Cancel"
                                >
                                  ✕
                                </button>
                              </div>
                            ) : (
                              <div className="flex items-center gap-2 mt-0.5">
                                <span className="text-xs font-extrabold text-emerald-600">
                                  {verizonProposedDate}
                                </span>
                                <div className="flex items-center gap-1 shrink-0">
                                  <button
                                    onClick={() => {
                                      setIssue1Action("approve");
                                      setEventLogs(prev => [
                                        {
                                          id: `evt-${Date.now()}`,
                                          updateType: "Update",
                                          objectName: "Opportunity",
                                          field: "Close Date",
                                          before: verizonCurrentDate,
                                          after: verizonProposedDate,
                                          actorType: "Agent Suggested, Human Approved",
                                          actorName: "Kevin Chen",
                                          ruleId: "rule-close-date-drift",
                                          issueId: "iss-verizon-close-date",
                                          timestamp: "Just now",
                                          source: "Gong transcript review",
                                          dealName: "Verizon Global Expansion",
                                        },
                                        ...prev
                                      ]);
                                      setCopilotStep(2);
                                      setTimeout(() => {
                                        setCopilotStep(3);
                                      }, 1300);
                                      toast.success("AI close date suggestion approved!");
                                    }}
                                    className="text-[8px] font-black text-emerald-700 hover:text-emerald-950 bg-emerald-50 hover:bg-emerald-100 border border-emerald-250 px-1 py-0.2 rounded transition cursor-pointer"
                                    title="Approve suggestion"
                                  >
                                    ✓ Approve
                                  </button>
                                  <button
                                    onClick={() => {
                                      setIsVerizonEditing(true);
                                    }}
                                    className="text-[8px] font-black text-indigo-700 hover:text-indigo-950 bg-indigo-50 hover:bg-indigo-100 border border-indigo-250 px-1 py-0.2 rounded transition cursor-pointer"
                                    title="Edit proposed date"
                                  >
                                    ✎ Edit
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Source Traceability Box */}
                        <div className="border-l-2 border-indigo-500 pl-3 py-1 bg-slate-50/50 rounded-r-md space-y-1 text-left">
                          <div className="flex items-center justify-between text-[9px] font-bold text-slate-400 uppercase tracking-wide">
                            <span>Source: Gong Sync (transcript-sales-sync-2026-07-12.txt)</span>
                            <a
                              href="/activities/gong-transcript-verizon"
                              target="_blank"
                              rel="noopener noreferrer"
                              className="hover:text-indigo-650 underline transition"
                            >
                              View Source ↗
                            </a>
                          </div>
                          <p className="text-xs text-slate-655 leading-normal italic font-semibold">
                            "Pepper Potts: We will definitely sign around late September, probably
                            Sept 30th once our legal team finishes review."
                          </p>
                        </div>
                      </div>
                    </div>

                      {/* Issue 1 Action Badge if actioned */}
                      {issue1Action === "approve" && (
                        <div className="mt-2.5 p-3 bg-emerald-50/80 border border-emerald-200 text-slate-800 rounded-lg text-[10px] font-medium space-y-2 animate-fade-in text-left">
                          <div className="flex items-center gap-1.5 text-emerald-800 font-extrabold text-[11px]">
                            <Check className="h-4 w-4 text-emerald-600 shrink-0" />
                            <span>Approved AI Suggestion Applied</span>
                          </div>
                          <div className="grid grid-cols-2 gap-x-4 gap-y-1 bg-white p-2 rounded-md border border-emerald-100 font-mono text-[9px] text-slate-600">
                            <div>
                              <span className="text-slate-400">Field:</span> Close Date
                            </div>
                            <div>
                              <span className="text-slate-400">Approved By:</span> Kevin Chen
                            </div>
                            <div>
                              <span className="text-slate-400">Old Value:</span> June 30, 2026
                            </div>
                            <div>
                              <span className="text-slate-400">New Value:</span> {verizonProposedDate}
                            </div>
                            <div>
                              <span className="text-slate-400">CRM Sync:</span> Completed
                            </div>
                            <div>
                              <span className="text-slate-400">Timestamp:</span> Just now
                            </div>
                          </div>
                          <div className="flex justify-end pt-1">
                            <button
                              onClick={() => {
                                setEventLogSearchQuery("Verizon");
                                setEventLogActionFilter("All");
                                setEventLogActorFilter("All");
                                setActiveTab("event-logs");
                                setIsCopilotDrawerOpen(false);
                                toast.success(
                                  "Navigated to Event Log showing Verizon Global sync event!",
                                );
                              }}
                              className="inline-flex items-center gap-1 text-[9px] font-extrabold text-indigo-600 hover:text-indigo-800 transition cursor-pointer"
                            >
                              <span>View Event Log Entry →</span>
                            </button>
                          </div>
                        </div>
                      )}
                      {issue1Action === "nudge" && (
                        <div className="mt-2.5 p-2 bg-amber-50 border border-amber-200 text-amber-850 rounded-lg text-[10px] font-bold flex items-center gap-1.5 animate-fade-in">
                          <AlertCircle className="h-3.5 w-3.5 text-amber-600 shrink-0" />
                          <span>AE Nudged — Sent Slack notification to Pepper Potts to fix.</span>
                        </div>
                      )}
                      {issue1Action === "dismiss" && (
                        <div className="mt-2.5 p-2 bg-slate-50 border border-slate-200 text-slate-500 rounded-lg text-[10px] font-bold flex items-center gap-1.5 animate-fade-in">
                          <X className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                          <span>Suggestion Dismissed — Signal marked as ignored.</span>
                        </div>
                      )}
                      {issue1Action === "skipped" && (
                        <div className="mt-2.5 p-2 bg-slate-50 border border-slate-200 text-slate-500 rounded-lg text-[10px] font-bold flex items-center gap-1.5 animate-fade-in">
                          <SkipForward className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                          <span>Suggestion Skipped — Advanced to next step.</span>
                        </div>
                      )}

                      {issue1Action === null && (
                        <div className="mt-2.5 flex items-center gap-1.5 animate-fade-in">
                          <button
                            onClick={() => {
                            setIssue1Action("approve");
                            setEventLogs(prev => [
                              {
                                id: `evt-${Date.now()}`,
                                updateType: "Update",
                                objectName: "Opportunity",
                                field: "Close Date",
                                before: verizonCurrentDate,
                                after: verizonProposedDate,
                                actorType: "Agent Suggested, Human Approved",
                                actorName: "Kevin Chen",
                                ruleId: "rule-close-date-drift",
                                issueId: "iss-verizon-close-date",
                                timestamp: "Just now",
                                source: "Gong transcript review",
                                dealName: "Verizon Global Expansion",
                              },
                              ...prev
                            ]);
                            setCopilotStep(2);
                            setTimeout(() => {
                              setCopilotStep(3);
                            }, 1300);
                          }}
                          className="flex-1 min-w-[65px] py-2 px-2 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-[10px] rounded-lg shadow-xs transition flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <span>✓ Approve</span>
                        </button>
                        <button
                          onClick={() => {
                            setIsVerizonCurrentEditing(true);
                          }}
                          className="flex-1 min-w-[65px] py-2 px-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 font-extrabold text-[10px] rounded-lg transition flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <span>✎ Edit Field</span>
                        </button>
                        <button
                          onClick={() => {
                            setIssue1Action("nudge");
                            setEventLogs(prev => [
                              {
                                id: `evt-${Date.now()}`,
                                updateType: "Update",
                                objectName: "Opportunity",
                                field: "Close Date",
                                before: verizonCurrentDate,
                                after: "Nudged AE",
                                actorType: "Agent Auto-Updated",
                                actorName: "Meeting Intelligence Agent",
                                ruleId: "rule-close-date-drift",
                                issueId: "iss-verizon-close-date",
                                timestamp: "Just now",
                                source: "Slack Integration",
                                dealName: "Verizon Global Expansion",
                              },
                              ...prev
                            ]);
                            setCopilotStep(2);
                            setTimeout(() => {
                              setCopilotStep(3);
                            }, 1300);
                          }}
                          className="flex-1 min-w-[65px] py-2 px-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 font-extrabold text-[10px] rounded-lg transition flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <span>↗ Nudge AE</span>
                        </button>
                        <button
                          onClick={() => {
                            setIssue1Action("dismiss");
                            setEventLogs(prev => [
                              {
                                id: `evt-${Date.now()}`,
                                updateType: "Update",
                                objectName: "Opportunity",
                                field: "Close Date",
                                before: verizonCurrentDate,
                                after: "Dismissed",
                                actorType: "Human",
                                actorName: "Kevin Chen",
                                ruleId: "rule-close-date-drift",
                                issueId: "iss-verizon-close-date",
                                timestamp: "Just now",
                                source: "Copilot Drawer",
                                dealName: "Verizon Global Expansion",
                              },
                              ...prev
                            ]);
                            setCopilotStep(2);
                            setTimeout(() => {
                              setCopilotStep(3);
                            }, 1300);
                            toast.success("AI Close Date suggestion dismissed.");
                          }}
                          className="flex-1 min-w-[65px] py-2 px-2 bg-white hover:bg-slate-50 text-slate-500 border border-slate-200 font-extrabold text-[10px] rounded-lg transition flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <span>✕ Dismiss</span>
                        </button>
                        <button
                          onClick={() => {
                            setIssue1Action("skipped");
                            setEventLogs(prev => [
                              {
                                id: `evt-${Date.now()}`,
                                updateType: "Update",
                                objectName: "Opportunity",
                                field: "Close Date",
                                before: verizonCurrentDate,
                                after: "Skipped",
                                actorType: "Human",
                                actorName: "Kevin Chen",
                                ruleId: "manual-update",
                                issueId: "none",
                                timestamp: "Just now",
                                source: "Copilot Skip Action",
                                dealName: "Verizon Global Expansion",
                              },
                              ...prev
                            ]);
                            setCopilotStep(3);
                            toast.success("Skipped Verizon close date suggestion.");
                          }}
                          className="flex-1 min-w-[65px] py-2 px-2 bg-white hover:bg-slate-50 text-slate-550 border border-slate-200 font-extrabold text-[10px] rounded-lg transition flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <span>↷ Skip</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* 🤖 Spinner 1 (Processing Issue 1 Action) */}
              {copilotStep === 2 && (
                <div className="flex items-start gap-3 animate-pulse">
                  <div className="w-8 h-8 rounded-lg bg-indigo-600 shrink-0 flex items-center justify-center text-white font-extrabold text-[10px]">
                    🤖
                  </div>
                  <div className="bg-slate-50 border border-slate-200 rounded-2xl rounded-tl-none p-4 text-xs text-slate-500 text-left max-w-[80%] flex items-center gap-2.5 font-sans">
                    <div className="h-4 w-4 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin shrink-0" />
                    <span>
                      {issue1Action === "approve"
                        ? "Applying AI suggestion and updating CRM record..."
                        : "Sending Slack notification alert to Pepper Potts..."}
                    </span>
                  </div>
                </div>
              )}

              {/* 👤 User responded: Done with Issue 1 */}
              {copilotStep >= 3 && (
                <div className="flex justify-end">
                  <div className="bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-2xl rounded-tr-none px-4 py-2 text-xs font-bold max-w-[80%] text-left shadow-2xs flex items-center gap-1.5 font-sans">
                    <Check className="h-3.5 w-3.5 text-emerald-650 shrink-0" />
                    <span>
                      {issue1Action === "approve"
                        ? "Approved Verizon AI Suggestion"
                        : issue1Action === "nudge"
                          ? "Nudged AE for Verizon"
                          : "Dismissed Verizon Suggestion"}
                    </span>
                  </div>
                </div>
              )}

              {/* 🤖 Issue 2 Content (Globex Next Steps) */}
              {copilotStep >= 3 && (
                <div className="flex items-start gap-3 animate-fade-in font-sans text-left">
                  <div className="w-8 h-8 rounded-lg bg-indigo-600 shrink-0 flex items-center justify-center text-white font-extrabold text-[10px]">
                    🤖
                  </div>
                  <div className="bg-slate-50 border border-slate-200 rounded-2xl rounded-tl-none p-4 shadow-sm text-left max-w-[88%] space-y-3.5 w-full">
                                        <div
                      className={`bg-white border rounded-xl p-4.5 space-y-3.5 shadow-xs text-left transition-all ${issue2Action ? "border-emerald-250 bg-emerald-50/5" : "border-amber-200"}`}
                    >
                      <div className="flex justify-between items-start gap-3">
                        <div className="space-y-0.5">
                          <span className="font-black text-slate-900 text-sm block">
                            Globex Cloud Trial
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <span className="text-[9px] font-black text-amber-600 bg-amber-50 px-2 py-0.5 rounded border border-amber-100 uppercase tracking-wide">
                            Medium
                          </span>
                          <span className="text-[9px] font-black text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100 uppercase tracking-wide flex items-center gap-0.5">
                            <Sparkles className="h-2.5 w-2.5 text-emerald-600 animate-pulse" />
                            96% Conf
                          </span>
                        </div>
                      </div>

                      <hr className="border-slate-100" />

                      <div className="space-y-3">
                        <div className="flex items-center justify-between text-xs font-bold text-slate-800">
                          <span>Issue: Next Steps Missing</span>
                          <a
                            href="/crm/record-globex-next-steps"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-0.5 text-[10px] font-bold text-indigo-650 hover:text-indigo-850 hover:underline transition"
                          >
                            View CRM Record <ExternalLink className="h-2.5 w-2.5" />
                          </a>
                        </div>

                        {/* Comparison Row */}
                        <div className="grid grid-cols-7 items-center gap-2 bg-slate-50/50 p-2.5 rounded-lg border border-slate-100 text-center">
                          <div className="col-span-3 text-left space-y-0.5 pl-1">
                            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">
                              Current CRM Next Steps
                            </span>
                            {isGlobexCurrentEditing ? (
                              <div className="flex items-center gap-1 mt-0.5">
                                <input
                                  type="text"
                                  value={globexCurrentEditValue}
                                  onChange={(e) => setGlobexCurrentEditValue(e.target.value)}
                                  className="text-xs font-bold text-slate-800 bg-slate-100 px-1 py-0.5 border border-slate-300 rounded outline-none max-w-[90px]"
                                />
                                <button
                                  onClick={() => {
                                    setGlobexCurrentSteps(globexCurrentEditValue);
                                    setEventLogs(prev => [
                                      {
                                        id: `evt-${Date.now()}`,
                                        updateType: "Update",
                                        objectName: "Opportunity",
                                        field: "Next Steps",
                                        before: globexCurrentSteps,
                                        after: globexCurrentEditValue,
                                        actorType: "Human",
                                        actorName: "Kevin Chen",
                                        ruleId: "manual-update",
                                        issueId: "none",
                                        timestamp: "Just now",
                                        source: "Copilot Inline Editor",
                                        dealName: "Globex Cloud Trial",
                                      },
                                      ...prev
                                    ]);
                                    setIsGlobexCurrentEditing(false);
                                    toast.success("CRM Next Steps field updated and saved!");
                                  }}
                                  className="text-emerald-700 hover:text-emerald-900 font-extrabold text-xs cursor-pointer"
                                  title="Save CRM Field"
                                >
                                  ✓
                                </button>
                                <button
                                  onClick={() => {
                                    setGlobexCurrentEditValue(globexCurrentSteps);
                                    setIsGlobexCurrentEditing(false);
                                  }}
                                  className="text-rose-600 hover:text-rose-800 font-extrabold text-xs cursor-pointer"
                                  title="Cancel"
                                >
                                  ✕
                                </button>
                              </div>
                            ) : (
                              <div className="flex items-center gap-1.5 mt-0.5">
                                <span className="text-xs font-medium text-slate-450 italic">
                                  {globexCurrentSteps}
                                </span>
                              </div>
                            )}
                          </div>
                          
                          <div className="col-span-1 flex justify-center text-slate-400 font-bold">
                            &rarr;
                          </div>

                          <div className="col-span-3 text-left space-y-0.5 pl-1">
                            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">
                              Proposed Next Steps
                            </span>
                            {isGlobexEditing ? (
                              <div className="flex items-center gap-1 mt-0.5">
                                <input
                                  type="text"
                                  value={globexEditValue}
                                  onChange={(e) => setGlobexEditValue(e.target.value)}
                                  className="text-xs font-bold text-emerald-700 bg-emerald-50 px-1 py-0.5 border border-emerald-300 rounded outline-none max-w-[120px]"
                                />
                                <button
                                  onClick={() => {
                                    setGlobexProposedSteps(globexEditValue);
                                    setIsGlobexEditing(false);
                                    toast.success("Proposed next steps updated!");
                                  }}
                                  className="text-emerald-700 hover:text-emerald-900 font-extrabold text-xs cursor-pointer"
                                  title="Save"
                                >
                                  ✓
                                </button>
                                <button
                                  onClick={() => {
                                    setGlobexEditValue(globexProposedSteps);
                                    setIsGlobexEditing(false);
                                  }}
                                  className="text-rose-600 hover:text-rose-800 font-extrabold text-xs cursor-pointer"
                                  title="Cancel"
                                >
                                  ✕
                                </button>
                              </div>
                            ) : (
                              <div className="flex items-center gap-2 mt-0.5">
                                <span className="text-xs font-extrabold text-emerald-600 truncate max-w-[85px]" title={globexProposedSteps}>
                                  {globexProposedSteps}
                                </span>
                                <div className="flex items-center gap-1 shrink-0">
                                  <button
                                    onClick={() => {
                                      setIssue2Action("approve");
                                      setEventLogs(prev => [
                                        {
                                          id: `evt-${Date.now()}`,
                                          updateType: "Update",
                                          objectName: "Opportunity",
                                          field: "Next Steps",
                                          before: globexCurrentSteps,
                                          after: globexProposedSteps,
                                          actorType: "Agent Suggested, Human Approved",
                                          actorName: "Kevin Chen",
                                          ruleId: "rule-next-steps-audit",
                                          issueId: "iss-globex-next-steps",
                                          timestamp: "Just now",
                                          source: "Meeting call transcript review",
                                          dealName: "Globex Cloud Trial",
                                        },
                                        ...prev
                                      ]);
                                      setCopilotStep(4);
                                      setTimeout(() => {
                                        setCopilotStep(5);
                                      }, 1300);
                                      toast.success("AI next steps suggestion approved!");
                                    }}
                                    className="text-[8px] font-black text-emerald-700 hover:text-emerald-950 bg-emerald-50 hover:bg-emerald-100 border border-emerald-250 px-1 py-0.2 rounded transition cursor-pointer"
                                    title="Approve suggestion"
                                  >
                                    ✓ Approve
                                  </button>
                                  <button
                                    onClick={() => {
                                      setIsGlobexEditing(true);
                                    }}
                                    className="text-[8px] font-black text-indigo-700 hover:text-indigo-950 bg-indigo-50 hover:bg-indigo-100 border border-indigo-250 px-1 py-0.2 rounded transition cursor-pointer"
                                    title="Edit proposed next steps"
                                  >
                                    ✎ Edit
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Source Traceability Box */}
                        <div className="border-l-2 border-indigo-500 pl-3 py-1 bg-slate-50/50 rounded-r-md space-y-1 text-left">
                          <div className="flex items-center justify-between text-[9px] font-bold text-slate-400 uppercase tracking-wide">
                            <span>Source: Email/Call (proposal-review-call-2026-07-15.txt)</span>
                            <a
                              href="/activities/proposal-review-globex"
                              target="_blank"
                              rel="noopener noreferrer"
                              className="hover:text-indigo-655 underline transition"
                            >
                              View Source ↗
                            </a>
                          </div>
                          <p className="text-xs text-slate-655 leading-normal italic font-semibold">
                            "AE: I will send over the customized technical trial agreement by Monday morning."
                          </p>
                        </div>
                      </div>
                    </div>

                      {/* Issue 2 Action Badge if actioned */}
                      {issue2Action === "approve" && (
                        <div className="mt-2.5 p-3 bg-emerald-50/80 border border-emerald-200 text-slate-800 rounded-lg text-[10px] font-medium space-y-2 animate-fade-in text-left">
                          <div className="flex items-center gap-1.5 text-emerald-800 font-extrabold text-[11px]">
                            <Check className="h-4 w-4 text-emerald-600 shrink-0" />
                            <span>Approved AI Suggestion Applied</span>
                          </div>
                          <div className="grid grid-cols-2 gap-x-4 gap-y-1 bg-white p-2 rounded-md border border-emerald-100 font-mono text-[9px] text-slate-600">
                            <div>
                              <span className="text-slate-400">Field:</span> Next Steps
                            </div>
                            <div>
                                             <span className="text-slate-400">New Value:</span> {globexProposedSteps}
                            </div>
                            <div>
                              <span className="text-slate-400">CRM Sync:</span> Completed
                            </div>
                            <div>
                              <span className="text-slate-400">Approved By:</span> Kevin Chen
                            </div>
                            <div>
                              <span className="text-slate-400">Old Value:</span> [Blank]
                            </div>
                            <div>
                              <span className="text-slate-400">Timestamp:</span> Just now
                            </div>
                          </div>
                          <div className="flex justify-end pt-1">
                            <button
                              onClick={() => {
                                setEventLogSearchQuery("Globex");
                                setEventLogActionFilter("All");
                                setEventLogActorFilter("All");
                                setActiveTab("event-logs");
                                setIsCopilotDrawerOpen(false);
                                toast.success(
                                  "Navigated to Event Log showing Globex Next Steps sync event!",
                                );
                              }}
                              className="inline-flex items-center gap-1 text-[9px] font-extrabold text-indigo-600 hover:text-indigo-800 transition cursor-pointer"
                            >
                              <span>View Event Log Entry →</span>
                            </button>
                          </div>
                        </div>
                      )}
                      {issue2Action === "nudge" && (
                        <div className="mt-2.5 p-2 bg-amber-50 border border-amber-200 text-amber-850 rounded-lg text-[10px] font-bold flex items-center gap-1.5 animate-fade-in">
                          <AlertCircle className="h-3.5 w-3.5 text-amber-600 shrink-0" />
                          <span>AE Nudged — Slack notification sent to AE to fill.</span>
                        </div>
                      )}
                      {issue2Action === "dismiss" && (
                        <div className="mt-2.5 p-2 bg-slate-50 border border-slate-200 text-slate-500 rounded-lg text-[10px] font-bold flex items-center gap-1.5 animate-fade-in">
                          <X className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                          <span>Suggestion Dismissed — Signal marked as ignored.</span>
                        </div>
                      )}
                      {issue2Action === "skipped" && (
                        <div className="mt-2.5 p-2 bg-slate-50 border border-slate-200 text-slate-500 rounded-lg text-[10px] font-bold flex items-center gap-1.5 animate-fade-in">
                          <SkipForward className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                          <span>Suggestion Skipped — Advanced to next step.</span>
                        </div>
                      )}

                    {/* Issue 2 Action Buttons */}
                    {issue2Action === null && (
                      <div className="pt-2.5 flex items-center gap-1.5 flex-wrap">
                        <button
                          onClick={() => {
                            setIssue2Action("approve");
                            setEventLogs(prev => [
                              {
                                id: `evt-${Date.now()}`,
                                updateType: "Update",
                                objectName: "Opportunity",
                                field: "Next Steps",
                                before: globexCurrentSteps,
                                after: globexProposedSteps,
                                actorType: "Agent Suggested, Human Approved",
                                actorName: "Kevin Chen",
                                ruleId: "rule-next-steps-audit",
                                issueId: "iss-globex-next-steps",
                                timestamp: "Just now",
                                source: "Meeting call transcript review",
                                dealName: "Globex Cloud Trial",
                              },
                              ...prev
                            ]);
                            setCopilotStep(4);
                            setTimeout(() => {
                              setCopilotStep(5);
                            }, 1300);
                          }}
                          className="flex-1 min-w-[65px] py-2 px-2 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-[10px] rounded-lg shadow-xs transition flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <span>✓ Approve</span>
                        </button>
                        <button
                          onClick={() => {
                            setIsGlobexCurrentEditing(true);
                          }}
                          className="flex-1 min-w-[65px] py-2 px-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 font-extrabold text-[10px] rounded-lg transition flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <span>✎ Edit Field</span>
                        </button>
                        <button
                          onClick={() => {
                            setIssue2Action("nudge");
                            setEventLogs(prev => [
                              {
                                id: `evt-${Date.now()}`,
                                updateType: "Update",
                                objectName: "Opportunity",
                                field: "Next Steps",
                                before: globexCurrentSteps,
                                after: "Nudged AE",
                                actorType: "Agent Auto-Updated",
                                actorName: "Opportunity Progression Agent",
                                ruleId: "rule-next-steps-audit",
                                issueId: "iss-globex-next-steps",
                                timestamp: "Just now",
                                source: "Slack Integration",
                                dealName: "Globex Cloud Trial",
                              },
                              ...prev
                            ]);
                            setCopilotStep(4);
                            setTimeout(() => {
                              setCopilotStep(5);
                            }, 1300);
                          }}
                          className="flex-1 min-w-[65px] py-2 px-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 font-extrabold text-[10px] rounded-lg transition flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <span>↗ Nudge AE</span>
                        </button>
                        <button
                          onClick={() => {
                            setIssue2Action("dismiss");
                            setEventLogs(prev => [
                              {
                                id: `evt-${Date.now()}`,
                                updateType: "Update",
                                objectName: "Opportunity",
                                field: "Next Steps",
                                before: globexCurrentSteps,
                                after: "Dismissed",
                                actorType: "Human",
                                actorName: "Kevin Chen",
                                ruleId: "rule-next-steps-audit",
                                issueId: "iss-globex-next-steps",
                                timestamp: "Just now",
                                source: "Copilot Drawer",
                                dealName: "Globex Cloud Trial",
                              },
                              ...prev
                            ]);
                            setCopilotStep(4);
                            setTimeout(() => {
                              setCopilotStep(5);
                            }, 1300);
                            toast.success("AI Next Steps suggestion dismissed.");
                          }}
                          className="flex-1 min-w-[65px] py-2 px-2 bg-white hover:bg-slate-50 text-slate-500 border border-slate-200 font-extrabold text-[10px] rounded-lg transition flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <span>✕ Dismiss</span>
                        </button>
                        <button
                          onClick={() => {
                            setIssue2Action("skipped");
                            setEventLogs(prev => [
                              {
                                id: `evt-${Date.now()}`,
                                updateType: "Update",
                                objectName: "Opportunity",
                                field: "Next Steps",
                                before: globexCurrentSteps,
                                after: "Skipped",
                                actorType: "Human",
                                actorName: "Kevin Chen",
                                ruleId: "manual-update",
                                issueId: "none",
                                timestamp: "Just now",
                                source: "Copilot Skip Action",
                                dealName: "Globex Cloud Trial",
                              },
                              ...prev
                            ]);
                            setCopilotStep(5);
                            toast.success("Skipped Globex next steps suggestion.");
                          }}
                          className="flex-1 min-w-[65px] py-2 px-2 bg-white hover:bg-slate-50 text-slate-500 border border-slate-200 font-extrabold text-[10px] rounded-lg transition flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <span>↷ Skip</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* 🤖 Spinner 2 (Processing Issue 2 Action) */}
              {copilotStep === 4 && (
                <div className="flex items-start gap-3 animate-pulse">
                  <div className="w-8 h-8 rounded-lg bg-indigo-600 shrink-0 flex items-center justify-center text-white font-extrabold text-[10px]">
                    🤖
                  </div>
                  <div className="bg-slate-50 border border-slate-200 rounded-2xl rounded-tl-none p-4 text-xs text-slate-500 text-left max-w-[80%] flex items-center gap-2.5 font-sans">
                    <div className="h-4 w-4 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin shrink-0" />
                    <span>
                      {issue2Action === "approve"
                        ? "Filling Next Steps inside Salesforce CRM..."
                        : "Sending Slack notification task to Owner..."}
                    </span>
                  </div>
                </div>
              )}

              {/* 👤 User responded: Done with Issue 2 */}
              {copilotStep >= 5 && (
                <div className="flex justify-end">
                  <div className="bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-2xl rounded-tr-none px-4 py-2 text-xs font-bold max-w-[80%] text-left shadow-2xs flex items-center gap-1.5 font-sans">
                    <Check className="h-3.5 w-3.5 text-emerald-655 shrink-0" />
                    <span>
                      {issue2Action === "approve"
                        ? "Approved Globex AI Suggestion"
                        : issue2Action === "nudge"
                          ? "Nudged AE for Globex"
                          : issue2Action === "skipped"
                            ? "Skipped Globex Suggestion"
                            : "Dismissed Globex Suggestion"}
                    </span>
                  </div>
                </div>
              )}

              {/* 🤖 Recommending Automated Policies and providing direct config */}
              {copilotStep >= 5 && (
                <div className="flex items-start gap-3 animate-fade-in font-sans text-left">
                  <div className="w-8 h-8 rounded-lg bg-indigo-600 shrink-0 flex items-center justify-center text-white font-extrabold text-[10px]">
                    🤖
                  </div>
                  <div className="bg-slate-50 border border-slate-200 rounded-2xl rounded-tl-none p-4 shadow-sm text-left max-w-[88%] space-y-4 w-full">
                    <p className="text-xs font-semibold text-slate-800 leading-relaxed">
                      Excellent! Both pipeline data issues have been resolved. Your Q3 Forecast is
                      now accurate and secure.
                    </p>

                    <div className="bg-indigo-50/50 border border-indigo-100 p-3.5 rounded-xl space-y-2.5">
                      <p className="text-[11px] text-slate-800 font-bold leading-normal">
                        To prevent Account Executives from making these errors next quarter,{" "}
                        <span className="text-indigo-650">
                          would you like to define and deploy automated policies directly here?
                        </span>
                      </p>
                      <p className="text-[10px] text-slate-500 font-medium leading-relaxed">
                        This establishes continuous background rules that cross-reference pipeline
                        fields with conversational traces.
                      </p>
                    </div>

                    {/* In-Chat Policy Configuration Form */}
                    <div className="space-y-3 pt-1 border-t border-slate-100">
                      {/* Policy 1: Intelligent Close Date */}
                      <div className="bg-white border border-slate-150 rounded-xl p-3.5 space-y-3 shadow-2xs">
                        <div className="flex justify-between items-center">
                          <span className="font-extrabold text-slate-800 text-xs flex items-center gap-1.5">
                            <Calendar className="h-3.5 w-3.5 text-indigo-500 shrink-0" />
                            Intelligent Close Dates
                          </span>
                          <span className="text-[9px] font-black text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-100 uppercase">
                            Continuous Scan
                          </span>
                        </div>

                        <p className="text-[10px] text-slate-500 leading-normal">
                          Extract commitments from communication transcripts and auto-flag stale
                          Close Dates.
                        </p>

                        <div className="flex flex-wrap gap-1.5 pt-1">
                          <span className="bg-slate-50 border border-slate-200 text-slate-600 px-2 py-0.5 rounded text-[9px] font-semibold flex items-center gap-1">
                            <span className="text-slate-400">🎙️</span> Gong Transcripts
                          </span>
                          <span className="bg-slate-50 border border-slate-200 text-slate-600 px-2 py-0.5 rounded text-[9px] font-semibold flex items-center gap-1">
                            <span className="text-slate-400">✉️</span> Gmail Threads
                          </span>
                        </div>

                        <div className="pt-2 border-t border-slate-100">
                          <button
                            onClick={() => {
                              setPolicyForm((prev) => ({
                                ...prev,
                                prompt: "Extract commitments from communication transcripts and auto-flag stale Close Dates.",
                                policyName: "Intelligent Close Date Audits",
                                scopeObject: "Opportunity",
                                scopePipeline: "All",
                                scopeTransition: "Proposal → Negotiation",
                                detectionLogic: "Continuous Scan of Gong Transcripts & Gmail Threads to verify Close Date",
                                evidenceSources: {
                                  crm: true,
                                  transcripts: true,
                                  emails: true,
                                  calendar: false,
                                  salesloft: false,
                                },
                                confidenceThreshold: 95,
                                autonomyLevel: "Approval Required",
                                enforcementMode: "Soft Rule",
                                intelligentFields: prev.intelligentFields.map(field => 
                                  field.name === "Close Date" 
                                    ? { ...field, enabled: true } 
                                    : { ...field, enabled: false }
                                ),
                                filters: {
                                  minimumDealValue: 50000,
                                  specificStages: "Negotiation,Proposal,Commit",
                                  strategicAccounts: false,
                                  renewals: false,
                                  specificTeams: "",
                                },
                                governance: {
                                  owner: "Kevin Chen",
                                  reviewFrequency: "Monthly",
                                  recipients: "revops-alerts@salesloft.com",
                                  expirationDate: "2026-12-31",
                                  auditLoggingEnabled: true,
                                },
                              }));
                              setCreationMethod("manual");
                              setPolicyDrawerStep(1);
                              setIsPolicyDrawerOpen(true);
                            }}
                            className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs rounded-lg transition flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                          >
                            <Settings2 className="h-3.5 w-3.5 text-white" />
                            <span>Configure Rule Settings</span>
                          </button>
                        </div>
                      </div>

                      {/* Policy 2: Next Step Gates */}
                      <div className="bg-white border border-slate-150 rounded-xl p-3.5 space-y-3 shadow-2xs">
                        <div className="flex justify-between items-center">
                          <span className="font-extrabold text-slate-800 text-xs flex items-center gap-1.5">
                            <CheckCircle2 className="h-3.5 w-3.5 text-indigo-500 shrink-0" />
                            Next Step Soft-Gates
                          </span>
                          <span className="text-[9px] font-black text-amber-600 bg-amber-50 px-2 py-0.5 rounded border border-amber-100 uppercase">
                            Validation Rule
                          </span>
                        </div>

                        <p className="text-[10px] text-slate-500 leading-normal">
                          Nudge AEs via Slack during pipeline transitions when 'Next Steps' is
                          generic/empty.
                        </p>

                        <div className="flex flex-wrap gap-1.5 pt-1">
                          <span className="bg-slate-50 border border-slate-200 text-slate-600 px-2 py-0.5 rounded text-[9px] font-semibold flex items-center gap-1">
                            Trigger Stage: <strong className="text-slate-850">Negotiation</strong>
                          </span>
                          <span className="bg-slate-50 border border-slate-200 text-slate-600 px-2 py-0.5 rounded text-[9px] font-semibold flex items-center gap-1">
                            Action: <strong className="text-slate-850">Slack AE Nudge</strong>
                          </span>
                        </div>

                        <div className="pt-2 border-t border-slate-100">
                          <button
                            onClick={() => {
                              setPolicyForm((prev) => ({
                                ...prev,
                                prompt: "Nudge AEs via Slack during pipeline transitions when 'Next Steps' is generic/empty.",
                                policyName: "Next Step Soft-Gates (Negotiation)",
                                scopeObject: "Opportunity",
                                scopePipeline: "All",
                                scopeTransition: "Proposal → Negotiation",
                                detectionLogic: "Nudge AEs via Slack when Negotiation next steps are generic or empty",
                                evidenceSources: {
                                  crm: true,
                                  transcripts: false,
                                  emails: false,
                                  calendar: false,
                                  salesloft: false,
                                },
                                confidenceThreshold: 90,
                                autonomyLevel: "Recommend Only",
                                enforcementMode: "Soft Rule",
                                intelligentFields: prev.intelligentFields.map(field => 
                                  field.name === "Next Step" 
                                    ? { ...field, enabled: true } 
                                    : { ...field, enabled: false }
                                ),
                                filters: {
                                  minimumDealValue: 0,
                                  specificStages: "Negotiation",
                                  strategicAccounts: false,
                                  renewals: false,
                                  specificTeams: "",
                                },
                                governance: {
                                  owner: "Kevin Chen",
                                  reviewFrequency: "Monthly",
                                  recipients: "revops-alerts@salesloft.com",
                                  expirationDate: "2026-12-31",
                                  auditLoggingEnabled: true,
                                },
                              }));
                              setCreationMethod("manual");
                              setPolicyDrawerStep(1);
                              setIsPolicyDrawerOpen(true);
                            }}
                            className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs rounded-lg transition flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                          >
                            <Settings2 className="h-3.5 w-3.5 text-white" />
                            <span>Configure Rule Settings</span>
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Policy Save Action Button */}
                    {!inChatPoliciesSaved ? (
                      <button
                        onClick={() => {
                          setIsInChatSaving(true);
                          setTimeout(() => {
                            // Sync back to parents list of policies
                            setPolicies((prev) => [
                              {
                                id: `pol-${Date.now()}-1`,
                                policyName: "Intelligent Close Date Audits",
                                ownedBy: "Kevin Chen",
                                agent: "Meeting Intelligence Agent",
                                mode: "Auto Fix (>95%)",
                                lastTriggered: "Just now",
                                successRate: 100,
                                status: "Enabled",
                              },
                              {
                                id: `pol-${Date.now()}-2`,
                                policyName: "Next Step Soft-Gates (Negotiation)",
                                ownedBy: "Kevin Chen",
                                agent: "Opportunity Progression Agent",
                                mode: "Approval Required",
                                lastTriggered: "Just now",
                                successRate: 100,
                                status: "Enabled",
                              },
                              ...prev,
                            ]);
                            setIsInChatSaving(false);
                            setInChatPoliciesSaved(true);
                            toast.success(
                              "✨ Automated policies configured and deployed successfully!",
                            );
                          }, 1200);
                        }}
                        disabled={isInChatSaving}
                        className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-extrabold text-xs rounded-xl shadow-md transition flex items-center justify-center gap-1.5 cursor-pointer border border-indigo-500/10"
                      >
                        {isInChatSaving ? (
                          <>
                            <div className="h-3.5 w-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            <span>Deploying Policies to Production...</span>
                          </>
                        ) : (
                          <>
                            <Bot className="h-4 w-4 text-white" />
                            <span>Deploy Default Suggested Policies</span>
                          </>
                        )}
                      </button>
                    ) : (
                      <div className="bg-emerald-50 border border-emerald-250 p-3 rounded-xl space-y-1.5 animate-fade-in">
                        <div className="flex items-center gap-1.5 text-emerald-800 text-xs font-bold">
                          <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                          <span>✨ Policies Deployed Successfully!</span>
                        </div>
                        <p className="text-[10px] text-emerald-700 font-medium leading-relaxed">
                          2 automated governance rules have been activated for the{" "}
                          <strong className="text-emerald-850">East Sales Team</strong>. AEs will
                          now receive real-time Slack and CRM prompts to prevent future forecast
                          drift.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Drawer Chat Input & Action Composer Footer */}
            <div className="px-5 py-4 border-t border-slate-100 bg-slate-50 space-y-3">
              {/* Composer row */}
              <div className="flex gap-2 items-center">
                <input
                  type="text"
                  disabled={true}
                  placeholder="AI Copilot: Audit review completed."
                  className="flex-1 bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none"
                />
                <button
                  disabled={true}
                  className="p-2.5 bg-slate-100 text-slate-400 rounded-xl flex items-center justify-center shrink-0"
                >
                  <Send className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === "event-logs" &&
        (() => {
          const filteredEventLogs = eventLogs.filter((log) => {
            if (eventLogSearchQuery.trim() !== "") {
              const q = eventLogSearchQuery.toLowerCase();
              const matchSearch =
                log.dealName.toLowerCase().includes(q) ||
                log.field.toLowerCase().includes(q) ||
                log.actorName.toLowerCase().includes(q) ||
                log.source.toLowerCase().includes(q);
              if (!matchSearch) return false;
            }
            if (eventLogActionFilter !== "All") {
              const mapped =
                eventLogActionFilter === "AI Auto-Filled"
                  ? "Agent Auto-Updated"
                  : eventLogActionFilter === "Admin Approved"
                    ? "Agent Suggested, Human Approved"
                    : eventLogActionFilter === "Manual Update"
                      ? "Human"
                      : "";
              if (mapped && log.actorType !== mapped) return false;
            }
            if (eventLogActorFilter !== "All") {
              const mapped =
                eventLogActorFilter === "AI Agent"
                  ? "Agent Auto-Updated"
                  : eventLogActorFilter === "Human"
                    ? "Human"
                    : eventLogActorFilter === "Admin"
                      ? "Agent Suggested, Human Approved"
                      : "";
              if (mapped && log.actorType !== mapped) return false;
            }
            return true;
          });

          return (
            <div className="p-6 max-w-7xl mx-auto w-full space-y-5 animate-fade-in">
              {/* Page Header */}
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 border border-indigo-100">
                    <ScrollText className="h-4 w-4 text-indigo-600" />
                  </div>
                  <h2 className="text-lg font-black text-slate-900 tracking-tight">
                    Data Quality Event Logs
                  </h2>
                </div>
                <p className="text-xs text-slate-500 pl-10">
                  Complete audit trail of every field change made by AI agents or humans — real-time
                  accountability for your pipeline.
                </p>
              </div>



              {/* Search + Filters Bar */}
              <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
                {/* Search */}
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                  <input
                    type="text"
                    value={eventLogSearchQuery}
                    onChange={(e) => setEventLogSearchQuery(e.target.value)}
                    placeholder="Search by Deal, AE Name, or Field..."
                    className="w-full pl-8 pr-4 py-2 text-xs rounded-lg border border-slate-200 bg-white text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 transition shadow-sm"
                  />
                </div>
                {/* Filter Dropdowns */}
                <div className="flex items-center gap-2 shrink-0">
                  <select className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:outline-none focus:ring-1 focus:ring-indigo-400 cursor-pointer shadow-sm">
                    <option>⏱ Timeframe: This Week</option>
                    <option>⏱ Timeframe: This Month</option>
                    <option>⏱ Timeframe: Last Quarter</option>
                    <option>⏱ Timeframe: All Time</option>
                  </select>
                  <select
                    value={eventLogActionFilter}
                    onChange={(e) => setEventLogActionFilter(e.target.value)}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:outline-none focus:ring-1 focus:ring-indigo-400 cursor-pointer shadow-sm"
                  >
                    <option value="All">⚙️ Action Type: All Actions</option>
                    <option value="AI Auto-Filled">⚙️ AI Auto-Filled</option>
                    <option value="Admin Approved">⚙️ Admin Approved</option>
                    <option value="Human Rejected">⚙️ Human Rejected</option>
                    <option value="Manual Update">⚙️ Manual Update</option>
                    <option value="Agent Nudge">⚙️ Agent Nudge</option>
                  </select>
                  <select
                    value={eventLogActorFilter}
                    onChange={(e) => setEventLogActorFilter(e.target.value)}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:outline-none focus:ring-1 focus:ring-indigo-400 cursor-pointer shadow-sm"
                  >
                    <option value="All">👤 Trigger: All Actors</option>
                    <option value="AI Agent">👤 AI Agent</option>
                    <option value="Human">👤 Human</option>
                    <option value="Admin">👤 Admin</option>
                  </select>
                  <button
                    onClick={() => toast.success("Event log exported as CSV!")}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition shadow-sm"
                  >
                    <Download className="h-3.5 w-3.5" /> Export
                  </button>
                </div>
              </div>

              {/* Event Log Table */}
              <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-[11px] border-collapse table-auto">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-[9px] font-black text-slate-500 uppercase tracking-wider">
                        <th className="px-3 py-3 whitespace-nowrap">Update Type</th>
                        <th className="px-3 py-3 whitespace-nowrap">Object</th>
                        <th className="px-3 py-3 whitespace-nowrap">Deal Name</th>
                        <th className="px-3 py-3 whitespace-nowrap">Field</th>
                        <th className="px-3 py-3 whitespace-nowrap">Data Delta (Before → After)</th>
                        <th className="px-3 py-3 whitespace-nowrap">ACTOR</th>
                        <th className="px-3 py-3 whitespace-nowrap">Agent Action</th>
                        <th className="px-3 py-3 whitespace-nowrap">Timestamp</th>
                        <th className="px-3 py-3 whitespace-nowrap">Source</th>
                        <th className="px-3 py-3 whitespace-nowrap text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredEventLogs.slice(0, 3).map((log) => {
                        let typeBadgeClass = "bg-blue-100 text-blue-800 border-blue-200";
                        if (log.updateType === "Create") typeBadgeClass = "bg-emerald-100 text-emerald-800 border-emerald-200";
                        if (log.updateType === "Delete") typeBadgeClass = "bg-rose-100 text-rose-800 border-rose-200";

                        let actorTypeBadgeClass = "bg-slate-100 text-slate-700 border-slate-300";
                        let agentActionText = "NA";
                        if (log.actorType === "Agent Suggested, Human Approved") {
                          actorTypeBadgeClass = "bg-indigo-100 text-indigo-800 border-indigo-200";
                          agentActionText = "Agent Suggested";
                        }
                        if (log.actorType === "Agent Auto-Updated") {
                          actorTypeBadgeClass = "bg-emerald-100 text-emerald-800 border-emerald-250";
                          agentActionText = "AI Autoupdated";
                        }

                        return (
                          <tr key={log.id} className="hover:bg-slate-50/50 transition-colors">
                            <td className="px-3 py-3.5 whitespace-nowrap">
                              <span className={`inline-flex items-center rounded border px-2 py-0.5 text-[9px] font-bold ${typeBadgeClass}`}>
                                {log.updateType}
                              </span>
                            </td>
                            <td className="px-3 py-3.5 whitespace-nowrap font-medium text-slate-750">
                              {log.objectName === "Opportunity" ? "Deal" : log.objectName}
                            </td>
                            <td className="px-3 py-3.5 whitespace-nowrap font-semibold text-slate-800">
                              {log.dealName || "--"}
                            </td>
                            <td className="px-3 py-3.5 whitespace-nowrap">
                              <span className="font-mono text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded border border-slate-200">
                                {log.field}
                              </span>
                            </td>
                            <td className="px-3 py-3.5 whitespace-nowrap">
                              <div className="flex items-center gap-1">
                                <span className="text-slate-400 bg-slate-100 border border-slate-200 rounded px-1.5 py-0.5 text-[10px] font-semibold line-through">
                                  {log.before}
                                </span>
                                <ArrowRight className="h-3 w-3 text-slate-450 shrink-0" />
                                <span className="text-slate-800 bg-emerald-50 border border-emerald-200 rounded px-1.5 py-0.5 text-[10px] font-extrabold">
                                  {log.after}
                                </span>
                              </div>
                            </td>
                            <td className="px-3 py-3.5 whitespace-nowrap font-semibold text-slate-800">
                              {log.actorName === "Opportunity Progression Agent" ? "AI Autoupdated" : log.actorName}
                            </td>
                            <td className="px-3 py-3.5 whitespace-nowrap relative group">
                              <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[9px] font-bold ${actorTypeBadgeClass} cursor-help`}>
                                {agentActionText}
                              </span>
                              {agentActionText !== "NA" && (
                                <div className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 hidden group-hover:block z-30 bg-slate-900 text-white text-[9px] px-2 py-1 rounded shadow-lg border border-slate-700 font-semibold whitespace-nowrap">
                                  Action ID: {log.ruleId || log.issueId || "N/A"}
                                </div>
                              )}
                            </td>
                            <td className="px-3 py-3.5 text-slate-500 font-medium whitespace-nowrap">
                              <div className="flex items-center gap-1.5">
                                <Clock className="h-3 w-3 text-slate-400 shrink-0" />
                                {log.timestamp}
                              </div>
                            </td>
                            <td className="px-3 py-3.5 whitespace-nowrap text-slate-655 font-medium">
                              {log.source}
                            </td>
                            <td className="px-3 py-3.5 text-right whitespace-nowrap">
                              <button
                                onClick={() =>
                                  toast.success(
                                    `${log.field} reverted back to ${log.before}`
                                  )
                                }
                                className="rounded border border-slate-200 bg-white px-2 py-0.5 text-[10px] font-bold text-slate-600 hover:bg-slate-50 hover:border-slate-350 transition cursor-pointer"
                              >
                                Revert
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                      {filteredEventLogs.length === 0 && (
                        <tr>
                          <td
                            colSpan={12}
                            className="px-4 py-10 text-center text-slate-400 font-medium"
                          >
                            No events match the selected filters.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Table Footer */}
                <div className="border-t border-slate-100 bg-slate-50/50 px-5 py-3 flex items-center justify-between">
                  <span className="text-[10px] text-slate-400 font-medium">
                    Showing {Math.min(3, filteredEventLogs.length)} of {eventLogs.length} events · Sorted
                    by most recent
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      className="rounded border border-slate-200 bg-white px-2.5 py-1 text-[10px] font-semibold text-slate-500 hover:bg-slate-50 transition disabled:opacity-40"
                      disabled
                    >
                      ← Prev
                    </button>
                    <span className="text-[10px] text-slate-500 font-medium">Page 1 of 1</span>
                    <button
                      className="rounded border border-slate-200 bg-white px-2.5 py-1 text-[10px] font-semibold text-slate-500 hover:bg-slate-50 transition disabled:opacity-40"
                      disabled
                    >
                      Next →
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })()}

      {/* Rule Builder Modal Overlay */}
      {isRuleBuilderModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto text-slate-850">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs transition-opacity duration-300"
            onClick={() => setIsRuleBuilderModalOpen(false)}
          />

          {/* Modal Container */}
          <div className="flex min-h-screen items-center justify-center p-4">
            <div className="relative w-full max-w-xl rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl transition-all duration-300 animate-in fade-in zoom-in-95">
              {/* Header */}
              <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
                <h3 className="text-base font-bold text-slate-900 tracking-tight">
                  Configure Agent Policy
                </h3>
                <button
                  onClick={() => setIsRuleBuilderModalOpen(false)}
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition"
                  aria-label="Close modal"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-4">
                {/* Section 1 - Object & Intelligent Field Selection */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="space-y-1.5 text-left">
                    <label className="text-xs font-bold text-slate-700 block">Object</label>
                    <select
                      defaultValue="Deal"
                      className="w-full text-xs font-semibold text-slate-800 border border-slate-200 bg-white p-2 rounded-lg focus:ring-1 focus:ring-violet-400 focus:border-violet-400 outline-none cursor-pointer shadow-sm"
                    >
                      <option value="Deal">Deal (Opportunity)</option>
                      <option value="Contact">Contact</option>
                      <option value="Account">Account</option>
                    </select>
                  </div>

                  <div className="space-y-1.5 text-left">
                    <label className="text-xs font-bold text-slate-700 block">
                      Intelligent Field
                    </label>
                    <select
                      value={selectedIntelligentField}
                      onChange={(e) => setSelectedIntelligentField(e.target.value)}
                      className="w-full text-xs font-semibold text-slate-800 border border-slate-200 bg-white p-2 rounded-lg focus:ring-1 focus:ring-violet-400 focus:border-violet-400 outline-none cursor-pointer shadow-sm"
                    >
                      <option value="Close Date">Close Date</option>
                      <option value="Primary Decision Maker">Primary Decision Maker</option>
                      <option value="Champion">Champion</option>
                      <option value="Competitor">Competitor</option>
                      <option value="Next Step">Next Step</option>
                      <option value="Economic Buyer">Economic Buyer</option>
                    </select>
                  </div>
                </div>

                {/* Section 2 - Target Scope (Workspace, Team, or Deal Type) */}
                <div className="space-y-1.5 text-left border-t border-slate-100 pt-3">
                  <label className="text-xs font-bold text-slate-700 block">Target Scope</label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <span className="text-[10px] text-slate-400 font-bold block mb-1">
                        Scope Type
                      </span>
                      <select
                        value={scopeType}
                        onChange={(e) => {
                          const val = e.target.value as "workspace" | "team" | "deal-type";
                          setScopeType(val);
                          if (val === "workspace") {
                            setScopeTarget("All Workspace Accounts & Deals");
                          } else if (val === "team") {
                            setScopeTarget("East Sales Team");
                          } else {
                            setScopeTarget("Enterprise Deals (>100k)");
                          }
                        }}
                        className="w-full text-xs font-semibold text-slate-800 border border-slate-200 bg-white p-2 rounded-lg focus:ring-1 focus:ring-violet-400 focus:border-violet-400 outline-none cursor-pointer shadow-sm"
                      >
                        <option value="workspace">Workspace Wide</option>
                        <option value="team">Team Specific</option>
                        <option value="deal-type">Deal Type Specific</option>
                      </select>
                    </div>

                    <div>
                      <span className="text-[10px] text-slate-400 font-bold block mb-1">
                        Choose Target
                      </span>
                      {scopeType === "workspace" && (
                        <select
                          value={scopeTarget}
                          onChange={(e) => setScopeTarget(e.target.value)}
                          className="w-full text-xs font-semibold text-slate-800 border border-slate-200 bg-white p-2 rounded-lg focus:ring-1 focus:ring-violet-400 focus:border-violet-400 outline-none cursor-pointer shadow-sm"
                        >
                          <option value="All Workspace Accounts & Deals">
                            All Workspace Accounts & Deals
                          </option>
                        </select>
                      )}
                      {scopeType === "team" && (
                        <select
                          value={scopeTarget}
                          onChange={(e) => setScopeTarget(e.target.value)}
                          className="w-full text-xs font-semibold text-slate-800 border border-slate-200 bg-white p-2 rounded-lg focus:ring-1 focus:ring-violet-400 focus:border-violet-400 outline-none cursor-pointer shadow-sm"
                        >
                          <option value="East Sales Team">East Sales Team</option>
                          <option value="West Sales Team">West Sales Team</option>
                          <option value="Global Enterprise">Global Enterprise</option>
                          <option value="SMB Sales Team">SMB Sales Team</option>
                        </select>
                      )}
                      {scopeType === "deal-type" && (
                        <select
                          value={scopeTarget}
                          onChange={(e) => setScopeTarget(e.target.value)}
                          className="w-full text-xs font-semibold text-slate-800 border border-slate-200 bg-white p-2 rounded-lg focus:ring-1 focus:ring-violet-400 focus:border-violet-400 outline-none cursor-pointer shadow-sm"
                        >
                          <option value="Enterprise Deals (>100k)">
                            Enterprise Deals (&gt;$100k)
                          </option>
                          <option value="Mid-Market Deals">Mid-Market Deals</option>
                          <option value="SMB Deals">SMB Deals</option>
                          <option value="Partner Opportunities">Partner Opportunities</option>
                        </select>
                      )}
                    </div>
                  </div>
                </div>

                {/* Section 3 - Fetch Data From (Context Sources) */}
                <div className="space-y-1.5 border-t border-slate-100 pt-3">
                  <label className="text-xs font-bold text-slate-700 block text-left">
                    Fetch Data From:
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {/* Email Conversations */}
                    <button
                      type="button"
                      onClick={() => setDataSources((prev) => ({ ...prev, emails: !prev.emails }))}
                      className={`flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                        dataSources.emails
                          ? "bg-violet-50/70 border-violet-300 text-violet-750"
                          : "bg-white border-slate-200 text-slate-500 hover:border-slate-300"
                      }`}
                    >
                      <div
                        className={`flex h-3.5 w-3.5 items-center justify-center rounded border transition-all ${
                          dataSources.emails
                            ? "bg-violet-600 border-violet-600 text-white"
                            : "border-slate-300"
                        }`}
                      >
                        {dataSources.emails && <Check className="h-2.5 w-2.5 stroke-[3]" />}
                      </div>
                      Email conversations
                    </button>

                    {/* Meeting Transcripts */}
                    <button
                      type="button"
                      onClick={() =>
                        setDataSources((prev) => ({ ...prev, meetings: !prev.meetings }))
                      }
                      className={`flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                        dataSources.meetings
                          ? "bg-violet-50/70 border-violet-300 text-violet-750"
                          : "bg-white border-slate-200 text-slate-500 hover:border-slate-300"
                      }`}
                    >
                      <div
                        className={`flex h-3.5 w-3.5 items-center justify-center rounded border transition-all ${
                          dataSources.meetings
                            ? "bg-violet-600 border-violet-600 text-white"
                            : "border-slate-300"
                        }`}
                      >
                        {dataSources.meetings && <Check className="h-2.5 w-2.5 stroke-[3]" />}
                      </div>
                      Meeting transcripts
                    </button>

                    {/* Call Transcripts */}
                    <button
                      type="button"
                      onClick={() => setDataSources((prev) => ({ ...prev, calls: !prev.calls }))}
                      className={`flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                        dataSources.calls
                          ? "bg-violet-50/70 border-violet-300 text-violet-750"
                          : "bg-white border-slate-200 text-slate-500 hover:border-slate-300"
                      }`}
                    >
                      <div
                        className={`flex h-3.5 w-3.5 items-center justify-center rounded border transition-all ${
                          dataSources.calls
                            ? "bg-violet-600 border-violet-600 text-white"
                            : "border-slate-300"
                        }`}
                      >
                        {dataSources.calls && <Check className="h-2.5 w-2.5 stroke-[3]" />}
                      </div>
                      Call transcripts
                    </button>

                    {/* Web Research (Disabled) */}
                    <div
                      className="flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed select-none"
                      title="Web research is only available for competitive or market intelligence fields"
                    >
                      <div className="flex h-3.5 w-3.5 items-center justify-center rounded border border-slate-200 bg-slate-50">
                        {/* No Checkmark */}
                      </div>
                      Web research (disabled for this field)
                    </div>
                  </div>
                </div>

                {/* Section 4 - Agent Prompt */}
                <div className="space-y-1.5 text-left border-t border-slate-100 pt-3">
                  <label className="text-xs font-bold text-slate-700 block">
                    Prompt for the Agent (Instructions)
                  </label>
                  <textarea
                    value={agentPrompt}
                    onChange={(e) => setAgentPrompt(e.target.value)}
                    rows={3}
                    placeholder="Review recent meeting/call transcripts, and emails to identify the anticipated contract signature date. Ignore generic timelines; look for specific month/day commitments."
                    className="w-full text-xs text-slate-700 border border-slate-200 bg-white p-2.5 rounded-lg focus:ring-1 focus:ring-violet-450 focus:border-violet-450 outline-none resize-none leading-relaxed shadow-inner"
                  />
                </div>

                {/* Section 5 - Agent Autonomy */}
                <div className="space-y-1.5 border-t border-slate-100 pt-3">
                  <label className="text-xs font-bold text-slate-700 block text-left">
                    Agent Autonomy
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {/* Option 1: Hybrid */}
                    <label
                      className={`flex items-start gap-2.5 rounded-xl border p-2 cursor-pointer transition ${
                        agentAutonomy === "hybrid"
                          ? "border-violet-300 bg-violet-50/10"
                          : "border-slate-200 bg-white hover:bg-slate-50"
                      }`}
                    >
                      <input
                        type="radio"
                        name="autonomy-rb"
                        checked={agentAutonomy === "hybrid"}
                        onChange={() => setAgentAutonomy("hybrid")}
                        className="mt-0.5 h-4 w-4 text-violet-600 border-slate-300 focus:ring-violet-500 cursor-pointer"
                      />
                      <div className="text-[11px] text-left">
                        <span className="font-extrabold text-slate-800 block">
                          Hybrid (Recommended)
                        </span>
                        <p className="text-slate-500 leading-normal mt-0.5">
                          Auto-updates if confidence &gt;90%. Otherwise requires human approval.
                        </p>
                      </div>
                    </label>

                    {/* Option 2: Always Recommend */}
                    <label
                      className={`flex items-start gap-2.5 rounded-xl border p-2 cursor-pointer transition ${
                        agentAutonomy === "recommend"
                          ? "border-violet-300 bg-violet-50/10"
                          : "border-slate-200 bg-white hover:bg-slate-50"
                      }`}
                    >
                      <input
                        type="radio"
                        name="autonomy-rb"
                        checked={agentAutonomy === "recommend"}
                        onChange={() => setAgentAutonomy("recommend")}
                        className="mt-0.5 h-4 w-4 text-violet-600 border-slate-300 focus:ring-violet-500 cursor-pointer"
                      />
                      <div className="text-[11px] text-left">
                        <span className="font-extrabold text-slate-800 block">
                          Always Recommend
                        </span>
                        <p className="text-slate-500 leading-normal mt-0.5">
                          Never auto-updates. All suggestions go to review queue.
                        </p>
                      </div>
                    </label>

                    {/* Option 3: Always Auto-Update */}
                    <label
                      className={`flex items-start gap-2.5 rounded-xl border p-2 cursor-pointer transition ${
                        agentAutonomy === "auto"
                          ? "border-violet-300 bg-violet-50/10"
                          : "border-slate-200 bg-white hover:bg-slate-50"
                      }`}
                    >
                      <input
                        type="radio"
                        name="autonomy-rb"
                        checked={agentAutonomy === "auto"}
                        onChange={() => setAgentAutonomy("auto")}
                        className="mt-0.5 h-4 w-4 text-violet-600 border-slate-300 focus:ring-violet-500 cursor-pointer"
                      />
                      <div className="text-[11px] text-left">
                        <span className="font-extrabold text-slate-800 block">
                          Always Auto-Update
                        </span>
                        <p className="text-slate-500 leading-normal mt-0.5">
                          Full autonomy. Instantly update CRM without approval.
                        </p>
                      </div>
                    </label>

                    {/* Option 4: On-Demand */}
                    <label
                      className={`flex items-start gap-2.5 rounded-xl border p-2 cursor-pointer transition ${
                        agentAutonomy === "on-demand"
                          ? "border-violet-300 bg-violet-50/10"
                          : "border-slate-200 bg-white hover:bg-slate-50"
                      }`}
                    >
                      <input
                        type="radio"
                        name="autonomy-rb"
                        checked={agentAutonomy === "on-demand"}
                        onChange={() => setAgentAutonomy("on-demand")}
                        className="mt-0.5 h-4 w-4 text-violet-600 border-slate-300 focus:ring-violet-500 cursor-pointer"
                      />
                      <div className="text-[11px] text-left">
                        <span className="font-extrabold text-slate-800 block">On-Demand</span>
                        <p className="text-slate-500 leading-normal mt-0.5">
                          Runs only when manually triggered by an administrator.
                        </p>
                      </div>
                    </label>
                  </div>
                </div>

                {/* Section 6 - Run Cadence */}
                <div className="space-y-1.5 text-left border-t border-slate-100 pt-3">
                  <label className="text-xs font-bold text-slate-700 block">Update Frequency</label>
                  <select
                    value={updateFrequency}
                    onChange={(e) => setUpdateFrequency(e.target.value)}
                    className="w-full text-xs font-semibold text-slate-800 border border-slate-200 bg-white p-2 rounded-lg focus:ring-1 focus:ring-violet-400 focus:border-violet-400 outline-none cursor-pointer shadow-sm"
                  >
                    <option value="Daily">Daily</option>
                    <option value="Hourly">Hourly</option>
                    <option value="Weekly">Weekly</option>
                    <option value="On-Demand">On-Demand</option>
                  </select>
                </div>
              </div>

              {/* Footer Actions */}
              <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-3.5 mt-5">
                <button
                  type="button"
                  onClick={() => setIsRuleBuilderModalOpen(false)}
                  className="rounded-lg border border-slate-200 bg-white hover:bg-slate-50 font-bold text-xs px-4.5 py-2 text-slate-655 transition cursor-pointer shadow-xs"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveRuleBuilderPolicy}
                  className="rounded-lg bg-violet-600 hover:bg-violet-700 text-white font-bold text-xs px-5 py-2 shadow-md hover:shadow-lg transition cursor-pointer active:scale-97 flex items-center gap-1.5"
                >
                  <Check className="h-3.5 w-3.5 stroke-[3]" />
                  Save & Activate Policy
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
