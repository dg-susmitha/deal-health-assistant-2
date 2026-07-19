import React, { useState } from "react";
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
  ownedBy: string;
  agent: string;
  mode: string;
  lastTriggered: string;
  successRate: number;
  status: "Enabled" | "Disabled" | "Needs Review";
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
  timestamp: string;
  actionType:
    "AI Auto-Filled" | "Admin Approved" | "Human Rejected" | "Manual Update" | "Agent Nudge";
  actor: "AI Agent" | "Admin" | "Human";
  dealName: string;
  field: string;
  before: string;
  after: string;
  rationale: string;
}

const initialEventLogs: EventLog[] = [
  {
    id: "evt-1",
    timestamp: "Today, 09:45 AM",
    actionType: "AI Auto-Filled",
    actor: "AI Agent",
    dealName: "Globex Corp",
    field: "Stage",
    before: "Discovery",
    after: "Proposal",
    rationale: "📄 NDA signed via DocuSign",
  },
  {
    id: "evt-2",
    timestamp: "Today, 08:30 AM",
    actionType: "Admin Approved",
    actor: "Admin",
    dealName: "Acme Expansion",
    field: "Close Date",
    before: "June 30",
    after: "Sept 30",
    rationale: "📄 Email: 'Budget moved to Q3'",
  },
  {
    id: "evt-3",
    timestamp: "Yesterday, 04:15 PM",
    actionType: "Human Rejected",
    actor: "Human",
    dealName: "Atlas Software",
    field: "Competitor",
    before: "--",
    after: "HubSpot",
    rationale: "🗣️ Call Transcript review",
  },
  {
    id: "evt-4",
    timestamp: "Yesterday, 02:00 PM",
    actionType: "Manual Update",
    actor: "Human",
    dealName: "TechCorp",
    field: "Next Step",
    before: "TBD",
    after: "Schedule Demo",
    rationale: "Updated manually by AE",
  },
  {
    id: "evt-5",
    timestamp: "Yesterday, 11:00 AM",
    actionType: "Agent Nudge",
    actor: "AI Agent",
    dealName: "Stark Industries",
    field: "Economic Buyer",
    before: "Missing",
    after: "Nudged",
    rationale: "Triggered by Proposal Stage entry",
  },
  {
    id: "evt-6",
    timestamp: "2 days ago",
    actionType: "AI Auto-Filled",
    actor: "AI Agent",
    dealName: "Initech Opportunity",
    field: "Champion",
    before: "None",
    after: "Peter Gibbons",
    rationale: "✉️ Gmail match on 'decision criteria' thread",
  },
  {
    id: "evt-7",
    timestamp: "3 days ago",
    actionType: "Admin Approved",
    actor: "Admin",
    dealName: "Hooli CRM",
    field: "Economic Buyer",
    before: "Unknown",
    after: "Gavin Belson",
    rationale: "📞 Calendar invite analysis",
  },
  {
    id: "evt-8",
    timestamp: "3 days ago",
    actionType: "Manual Update",
    actor: "Human",
    dealName: "Wayne Enterprises",
    field: "Close Date",
    before: "Dec 31",
    after: "Nov 15",
    rationale: "Manual AE correction",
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
}: {
  initialTab?: "overview" | "policies" | "reports" | "event-logs";
}) {
  const [activeTab, setActiveTab] = useState<"overview" | "policies" | "reports" | "event-logs">(
    initialTab,
  );

  React.useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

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
  const [scopeType, setScopeType] = useState<"workspace" | "team" | "deal-type">("team");
  const [scopeTarget, setScopeTarget] = useState("East Sales Team");
  const [agentAutonomy, setAgentAutonomy] = useState("hybrid");
  const [updateFrequency, setUpdateFrequency] = useState("Daily");

  // Reports Tab States
  const [forecastReportState, setForecastReportState] = useState<"idle" | "running" | "ready">(
    "idle",
  );
  const [isCopilotDrawerOpen, setIsCopilotDrawerOpen] = useState(false);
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
    autonomyLevel: "Approval Required" as
      "Recommend Only" | "Approval Required" | "Fully Autonomous" | "Hybrid Mode",
    enforcementMode: "Soft Rule" as "Hard Rule" | "Soft Rule",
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
      id: "pol-1",
      policyName: "Opportunity Progression Policy",
      ownedBy: "Kevin Chen",
      agent: "Opportunity Progression Agent",
      mode: "Auto Fix (>95%)",
      lastTriggered: "2 mins ago",
      successRate: 96,
      status: "Enabled",
    },
    {
      id: "pol-2",
      policyName: "Duplicate Resolution",
      ownedBy: "RevOps System",
      agent: "Duplicate Detection Agent",
      mode: "Approval Required",
      lastTriggered: "5 mins ago",
      successRate: 98,
      status: "Enabled",
    },
    {
      id: "pol-3",
      policyName: "Meeting Intelligence",
      ownedBy: "Kevin Chen",
      agent: "Meeting Intelligence Agent",
      mode: "Recommend Only",
      lastTriggered: "12 mins ago",
      successRate: 94,
      status: "Enabled",
    },
    {
      id: "pol-4",
      policyName: "Forecast Consistency",
      ownedBy: "Sales Manager Group",
      agent: "Forecast Consistency Agent",
      mode: "Manual Review",
      lastTriggered: "1 hour ago",
      successRate: 91,
      status: "Needs Review",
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
      prompt: "",
      policyName: "",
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
      conjunction: "AND",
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
    setCreationMethod("manual");
    setPolicyDrawerStep(1);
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
    const newPolicy: PolicyItem = {
      id: `pol-${Date.now()}`,
      policyName: policyForm.policyName || "Custom AI Governance Rule",
      ownedBy: "Kevin Chen",
      agent: "Opportunity Progression Agent",
      mode:
        policyForm.autonomyLevel === "Fully Autonomous"
          ? `Auto Fix (>${policyForm.confidenceThreshold}%)`
          : policyForm.autonomyLevel === "Approval Required"
            ? "Approval Required"
            : "Recommend Only",
      lastTriggered: "Just created",
      successRate: policyForm.confidenceThreshold,
      status: enableImmediately ? "Enabled" : "Disabled",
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

      {/* Sub Header / Tabs & Filters Row */}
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
            onClick={() => setActiveTab("reports")}
            className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-all duration-200 cursor-pointer ${
              activeTab === "reports"
                ? "bg-white text-indigo-700 shadow-sm border border-slate-200/50"
                : "text-slate-500 hover:text-slate-800 hover:bg-slate-50/50"
            }`}
          >
            Reports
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

      {activeTab === "overview" && (
        <div className="p-6 max-w-7xl mx-auto w-full space-y-6 animate-fade-in">
          {/* Section 1 - AI Command Center (Hero) */}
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

          {/* AI Insights Banner */}
          {!isInsightsBannerDismissed && (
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
                      onClick={() => setIsRuleBuilderModalOpen(true)}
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

          {/* Section 5 - Human vs AI Contributions + Weekly Pipeline Changes */}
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
        </div>
      )}

      {activeTab === "policies" && (
        <div className="p-6 max-w-7xl mx-auto w-full space-y-6 animate-fade-in">
          {/* Current Agent Policies Section */}
          <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-slate-800">Current Active Policies</h3>
                <p className="text-[11px] text-slate-400">
                  Configure AI levels of autonomy and monitoring parameters
                </p>
              </div>
              <button
                onClick={openCreatePolicyDrawer}
                className="flex items-center gap-1 rounded bg-slate-900 px-3 py-1.5 text-xs font-bold text-white shadow hover:bg-slate-800"
              >
                + Create Policy
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                    <th className="p-4">Policy & Associated Agent</th>
                    <th className="p-4">Owned By</th>
                    <th className="p-4">Autonomy / Automation Mode</th>
                    <th className="p-4 text-center">Last Triggered</th>
                    <th className="p-4 text-center">Success Rate</th>
                    <th className="p-4 text-center">Status</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                  {policies.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50/50">
                      <td className="p-4 space-y-0.5">
                        <div className="font-bold text-slate-800">{p.policyName}</div>
                        <div className="text-[10px] text-slate-400 flex items-center gap-1">
                          <Bot className="h-3 w-3 text-emerald-600" /> {p.agent}
                        </div>
                      </td>
                      <td className="p-4 text-slate-500">{p.ownedBy}</td>
                      <td className="p-4">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] text-slate-800 border border-slate-200">
                          <Zap className="h-3 w-3 text-emerald-600" /> {p.mode}
                        </span>
                      </td>
                      <td className="p-4 text-center text-slate-500">{p.lastTriggered}</td>
                      <td className="p-4 text-center font-bold text-emerald-600">
                        {p.successRate}%
                      </td>
                      <td className="p-4 text-center">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[9px] font-bold ${
                            p.status === "Enabled"
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              : "bg-red-50 text-red-700 border border-red-200"
                          }`}
                        >
                          {p.status}
                        </span>
                      </td>
                      <td className="p-4 text-right space-x-1.5">
                        <button
                          onClick={() => handleTogglePolicyStatus(p.id)}
                          className="text-[10px] font-bold text-slate-500 hover:text-slate-800"
                        >
                          {p.status === "Enabled" ? "Pause" : "Resume"}
                        </button>
                        <span className="text-slate-200">|</span>
                        <button
                          onClick={() => openDuplicatePolicyDrawer(p)}
                          className="text-[10px] font-bold text-slate-500 hover:text-slate-800"
                        >
                          Duplicate
                        </button>
                        <span className="text-slate-200">|</span>
                        <button className="text-[10px] font-bold text-emerald-600 hover:text-emerald-800">
                          Edit Mode
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* AI Recommended Policies Section */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
                AI Recommended Policies
              </h3>
              <span className="rounded-full bg-emerald-100 border border-emerald-200 text-emerald-700 text-[10px] font-bold px-2 py-0.5">
                Proactive Continuous Learning
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {recommendedPolicies.map((rec) => (
                <div
                  key={rec.id}
                  className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm flex flex-col justify-between hover:border-slate-300 transition"
                >
                  <div className="space-y-3">
                    {/* Header */}
                    <div className="flex items-center justify-between">
                      <span className="text-[9px] font-bold tracking-wider text-slate-400 uppercase">
                        Anomalous Pattern Detected
                      </span>
                      <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-150">
                        {rec.confidence}% Confidence
                      </span>
                    </div>

                    {/* Observed logic */}
                    <h4 className="text-xs font-bold text-slate-800 leading-snug">
                      {rec.observed}
                    </h4>

                    {/* Recommendation details */}
                    <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 text-[11px] text-slate-700 space-y-1.5 leading-relaxed">
                      <span className="font-bold text-slate-800 block">
                        Proposed Policy Solution:
                      </span>
                      <p>{rec.recommendation}</p>
                    </div>

                    {/* Evidence & Impact */}
                    <div className="space-y-1.5 text-[10px] text-slate-500 pt-2 border-t border-slate-100">
                      <div>
                        <span className="font-bold text-slate-700">Audit Evidence: </span>
                        <span>{rec.evidence}</span>
                      </div>
                      <div className="flex items-center gap-1 text-[10px] font-semibold text-emerald-600">
                        <TrendingUp className="h-3 w-3 shrink-0" />
                        <span>Impact: {rec.impact}</span>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                    <button
                      onClick={() =>
                        setRecommendedPolicies((prev) => prev.filter((p) => p.id !== rec.id))
                      }
                      className="text-[10px] font-bold text-slate-400 hover:text-slate-600 px-2 py-1.5"
                    >
                      Dismiss
                    </button>
                    <button
                      onClick={() => handleAcceptRecommendedPolicy(rec)}
                      className="rounded bg-slate-900 hover:bg-slate-800 text-white font-bold text-[10px] px-3 py-1.5 shadow transition"
                    >
                      Accept Policy
                    </button>
                  </div>
                </div>
              ))}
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
                        3 critical data mismatches found inflating your Q3 Forecast by $32M.
                      </h3>
                      <p className="text-[11px] text-slate-500 font-medium leading-relaxed font-sans">
                        The AI audit identified{" "}
                        <strong className="text-rose-650 font-extrabold">
                          2 deals in 'Commit'
                        </strong>{" "}
                        where transcripts indicate the close date pushed to next quarter, and{" "}
                        <strong className="text-amber-650 font-extrabold font-semibold">
                          1 deal in 'Negotiation'
                        </strong>{" "}
                        with invalid/gibberish text in the 'Next Step' field.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5 shrink-0">
                    <button
                      onClick={() => {
                        setIsCopilotDrawerOpen(true);
                        setCopilotStep(0);
                        setSelectedCopilotIssues([0, 1]);
                        setIssue1Action(null);
                        setIssue2Action(null);
                        setInChatPoliciesSaved(false);
                        setIsInChatSaving(false);
                        toast.success("Opening AI Forecast Copilot to fix issues!");
                      }}
                      className="rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs px-4.5 py-2.5 shadow-sm hover:shadow-indigo-500/10 flex items-center gap-1.5 transition cursor-pointer"
                    >
                      <Sparkles className="h-3.5 w-3.5 animate-pulse" />
                      <span>Fix Issues</span>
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

      {/* AI POLICY CREATION SLIDE-OVER WIZARD */}
      {isPolicyDrawerOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity animate-fade-in"
            onClick={() => setIsPolicyDrawerOpen(false)}
          />

          <div className="absolute inset-y-0 right-0 pl-10 max-w-full flex">
            <div className="w-screen max-w-2xl bg-white shadow-2xl border-l border-slate-200 flex flex-col justify-between animate-slide-left">
              {/* Header */}
              <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                <div className="space-y-1">
                  <span className="text-[9px] font-black uppercase tracking-wider text-slate-400 bg-slate-200 px-2 py-0.5 rounded">
                    Step {getVisualStepIndex()} of {getTotalSteps()}
                  </span>
                  <h2 className="text-sm font-bold text-slate-800 flex items-center gap-1.5 mt-1">
                    <Sparkles className="h-4 w-4 text-indigo-600 animate-pulse" />
                    <span>AI-Powered Policy Builder</span>
                  </h2>
                </div>
                <div className="flex items-center gap-2">
                  {creationMethod === "manual" ? (
                    <button
                      type="button"
                      onClick={() => {
                        setCreationMethod("ai");
                        setPolicyDrawerStep(1);
                      }}
                      className="rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-3 py-1.5 shadow-sm flex items-center gap-1 transition-all duration-200"
                    >
                      <Sparkles className="h-3 w-3" />
                      <span>Create with AI</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setCreationMethod("manual");
                        setPolicyDrawerStep(1);
                        setPolicyForm((prev) => ({ ...prev, prompt: "" }));
                      }}
                      className="rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs px-3 py-1.5 shadow-sm flex items-center gap-1 transition-all duration-200"
                    >
                      <span>Create Manually</span>
                    </button>
                  )}
                  <button
                    onClick={() => setIsPolicyDrawerOpen(false)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition"
                  >
                    <X className="h-4.5 w-4.5" />
                  </button>
                </div>
              </div>

              {/* Content Area */}
              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                {/* STEP 1 (AI Mode): Describe Prompt */}
                {policyDrawerStep === 1 && creationMethod === "ai" && (
                  <div className="space-y-5">
                    <div className="space-y-2">
                      <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                        Describe the rule you want AI to enforce
                      </h3>
                      <p className="text-[11px] text-slate-500 leading-relaxed">
                        Use natural language to outline business rules or data logic. Our AI will
                        automatically translate this intent into a structural CRM policy.
                      </p>
                    </div>

                    <div className="relative">
                      <textarea
                        value={policyForm.prompt}
                        onChange={(e) => setPolicyForm({ ...policyForm, prompt: e.target.value })}
                        placeholder="Example: 'I don't want opportunities to move from Proposal to Negotiation unless the Primary Decision Maker has been identified.'"
                        className="w-full h-32 rounded-xl border border-slate-200 p-4 text-xs focus:ring-2 focus:ring-slate-900 focus:border-transparent outline-none resize-none leading-relaxed text-slate-700 placeholder-slate-400 shadow-sm"
                      />
                    </div>

                    {/* Suggested Prompts */}
                    <div className="space-y-2">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                        Suggested Templates
                      </span>
                      <div className="grid grid-cols-1 gap-2">
                        {[
                          "Require Close Date before Proposal",
                          "Ensure Champion is identified before Negotiation",
                          "Detect incorrect competitors from meeting transcripts",
                          "Detect stale opportunities after 30 days",
                        ].map((suggestion, idx) => (
                          <button
                            key={idx}
                            onClick={() => setPolicyForm({ ...policyForm, prompt: suggestion })}
                            className="text-left text-xs p-3 rounded-lg border border-slate-150 bg-slate-50/50 hover:bg-slate-50 hover:border-slate-300 font-semibold text-slate-700 transition"
                          >
                            💡 {suggestion}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="pt-4 flex justify-end">
                      <button
                        onClick={handleGeneratePolicy}
                        disabled={!policyForm.prompt || isGeneratingPolicy}
                        className="rounded-lg bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white font-bold text-xs px-5 py-2.5 shadow flex items-center gap-1.5 transition"
                      >
                        {isGeneratingPolicy ? (
                          <>
                            <span className="animate-spin text-white">⚙️</span>
                            <span>Thinking...</span>
                          </>
                        ) : (
                          <>
                            <Sparkles className="h-3.5 w-3.5" />
                            <span>Generate Policy</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}

                {/* STEP 1 (Manual Mode) or STEP 2 (AI Mode): Upgraded Details Configuration */}
                {((creationMethod === "manual" && policyDrawerStep === 1) ||
                  (creationMethod === "ai" && policyDrawerStep === 2)) && (
                  <div className="space-y-6">
                    {creationMethod === "ai" && (
                      <div className="bg-emerald-50 border border-emerald-250 p-4 rounded-xl flex items-start gap-3">
                        <span className="text-xl">✨</span>
                        <div>
                          <h4 className="text-xs font-bold text-emerald-800">
                            AI Generated Structure Successfully
                          </h4>
                          <p className="text-[10px] text-emerald-600 mt-0.5">
                            Please review the parsed properties below and make edits where
                            necessary.
                          </p>
                        </div>
                      </div>
                    )}

                    {creationMethod === "manual" && (
                      <div className="space-y-1">
                        <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                          Define Policy Details
                        </h3>
                        <p className="text-[11px] text-slate-500">
                          Configure visual validation rules, intelligent fields, exception lists,
                          and governance parameters.
                        </p>
                      </div>
                    )}

                    {/* Policy Name & Basic Details */}
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                          Policy Name
                        </label>
                        <input
                          type="text"
                          value={policyForm.policyName}
                          onChange={(e) =>
                            setPolicyForm({ ...policyForm, policyName: e.target.value })
                          }
                          placeholder="e.g. Economic Buyer Verification"
                          className="w-full rounded-lg border border-slate-200 p-2.5 text-xs focus:ring-2 focus:ring-slate-900 outline-none text-slate-700 font-semibold bg-white"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                          CRM Object
                        </label>
                        <input
                          type="text"
                          value={policyForm.scopeObject}
                          onChange={(e) =>
                            setPolicyForm({ ...policyForm, scopeObject: e.target.value })
                          }
                          className="w-full rounded-lg border border-slate-200 p-2.5 text-xs text-slate-700 bg-slate-50 font-bold outline-none"
                        />
                      </div>
                    </div>

                    {/* POLICY TYPE Selector (The Fork in the Road) */}
                    <div className="space-y-3 pt-1 text-left">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                        Policy Type
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {/* Card 1: Intelligent Field */}
                        <div
                          onClick={() => setPolicyType("intelligent")}
                          className={`p-4 rounded-xl border flex flex-col justify-between hover:border-indigo-350 hover:shadow-2xs transition duration-200 cursor-pointer text-left group ${
                            policyType === "intelligent"
                              ? "border-indigo-600 bg-indigo-50/10 ring-2 ring-indigo-600/15 shadow-3xs"
                              : "border-slate-200 bg-white shadow-3xs"
                          }`}
                        >
                          <div className="space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                                <span className="text-sm">🧠</span> Intelligent Field (Always-On)
                              </span>
                              <div
                                className={`h-4 w-4 rounded-full border flex items-center justify-center ${
                                  policyType === "intelligent"
                                    ? "border-indigo-600"
                                    : "border-slate-300"
                                }`}
                              >
                                {policyType === "intelligent" && (
                                  <div className="h-2 w-2 rounded-full bg-indigo-600" />
                                )}
                              </div>
                            </div>
                            <p className="text-[11px] text-slate-500 leading-normal font-medium">
                              AI continuously monitors connected sources (calls, emails) to
                              automatically update and enrich a specific field.
                            </p>
                          </div>
                        </div>

                        {/* Card 2: Stage Gate Rule */}
                        <div
                          onClick={() => setPolicyType("stage_gate")}
                          className={`p-4 rounded-xl border flex flex-col justify-between hover:border-indigo-350 hover:shadow-2xs transition duration-200 cursor-pointer text-left group ${
                            policyType === "stage_gate"
                              ? "border-indigo-600 bg-indigo-50/10 ring-2 ring-indigo-600/15 shadow-3xs"
                              : "border-slate-200 bg-white shadow-3xs"
                          }`}
                        >
                          <div className="space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                                <span className="text-sm">🛑</span> Stage Gate Rule
                                (Condition-Based)
                              </span>
                              <div
                                className={`h-4 w-4 rounded-full border flex items-center justify-center ${
                                  policyType === "stage_gate"
                                    ? "border-indigo-600"
                                    : "border-slate-300"
                                }`}
                              >
                                {policyType === "stage_gate" && (
                                  <div className="h-2 w-2 rounded-full bg-indigo-600" />
                                )}
                              </div>
                            </div>
                            <p className="text-[11px] text-slate-500 leading-normal font-medium">
                              Event-triggered logic that enforces data requirements when records
                              meet specific criteria.
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Stage Gate Rule view details */}
                    {policyType === "stage_gate" && (
                      <div className="space-y-5 animate-fade-in text-left">
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                              Pipeline Segment
                            </label>
                            <input
                              type="text"
                              value={policyForm.scopePipeline}
                              onChange={(e) =>
                                setPolicyForm({ ...policyForm, scopePipeline: e.target.value })
                              }
                              className="w-full rounded-lg border border-slate-200 p-2.5 text-xs text-slate-700 bg-slate-50 font-bold outline-none"
                            />
                          </div>
                          <div className="space-y-2">
                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                              Stage Transition
                            </label>
                            <input
                              type="text"
                              value={policyForm.scopeTransition}
                              onChange={(e) =>
                                setPolicyForm({ ...policyForm, scopeTransition: e.target.value })
                              }
                              className="w-full rounded-lg border border-slate-200 p-2.5 text-xs text-slate-700 bg-slate-50 font-bold outline-none"
                            />
                          </div>
                        </div>

                        {/* Visual Rule Builder */}
                        <div className="space-y-3 pt-3 border-t border-slate-100">
                          <div className="flex justify-between items-center">
                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                              Detection Logic (Visual Rule Builder)
                            </label>
                            <div className="flex bg-slate-100 p-0.5 rounded border border-slate-200">
                              <button
                                type="button"
                                onClick={() => setPolicyForm({ ...policyForm, conjunction: "AND" })}
                                className={`px-2 py-0.5 text-[9px] font-bold rounded ${
                                  policyForm.conjunction === "AND"
                                    ? "bg-white text-slate-800 shadow-sm"
                                    : "text-slate-400"
                                }`}
                              >
                                AND
                              </button>
                              <button
                                type="button"
                                onClick={() => setPolicyForm({ ...policyForm, conjunction: "OR" })}
                                className={`px-2 py-0.5 text-[9px] font-bold rounded ${
                                  policyForm.conjunction === "OR"
                                    ? "bg-white text-slate-800 shadow-sm"
                                    : "text-slate-400"
                                }`}
                              >
                                OR
                              </button>
                            </div>
                          </div>

                          <div className="space-y-2 bg-slate-50/50 p-4 rounded-xl border border-slate-150">
                            {policyForm.visualRules.map((rule, idx) => (
                              <div key={idx} className="flex gap-2 items-center">
                                <select
                                  value={rule.field}
                                  onChange={(e) => {
                                    const copy = [...policyForm.visualRules];
                                    copy[idx].field = e.target.value;
                                    setPolicyForm({ ...policyForm, visualRules: copy });
                                  }}
                                  className="rounded border border-slate-200 bg-white p-2 text-xs font-semibold text-slate-700 focus:ring-1 focus:ring-slate-900 outline-none flex-1"
                                >
                                  <option value="Stage">Stage</option>
                                  <option value="Primary Decision Maker">
                                    Primary Decision Maker
                                  </option>
                                  <option value="Champion">Champion</option>
                                  <option value="Competitor">Competitor</option>
                                  <option value="Close Date">Close Date</option>
                                  <option value="Next Step">Next Step</option>
                                  <option value="Economic Buyer">Economic Buyer</option>
                                  <option value="Inactivity">Inactivity (Days)</option>
                                </select>

                                <select
                                  value={rule.operator}
                                  onChange={(e) => {
                                    const copy = [...policyForm.visualRules];
                                    copy[idx].operator = e.target.value;
                                    setPolicyForm({ ...policyForm, visualRules: copy });
                                  }}
                                  className="rounded border border-slate-200 bg-white p-2 text-xs font-semibold text-slate-700 focus:ring-1 focus:ring-slate-900 outline-none w-32"
                                >
                                  <option value="equals">equals</option>
                                  <option value="is empty">is empty</option>
                                  <option value="changes to">changes to</option>
                                  <option value="exceeds">exceeds</option>
                                  <option value="differs from AI inference">differs from AI</option>
                                </select>

                                <input
                                  type="text"
                                  value={rule.value}
                                  onChange={(e) => {
                                    const copy = [...policyForm.visualRules];
                                    copy[idx].value = e.target.value;
                                    setPolicyForm({ ...policyForm, visualRules: copy });
                                  }}
                                  placeholder={rule.operator === "is empty" ? "N/A" : "Value..."}
                                  disabled={rule.operator === "is empty"}
                                  className="rounded border border-slate-200 bg-white p-2 text-xs font-semibold text-slate-700 focus:ring-1 focus:ring-slate-900 outline-none w-32"
                                />

                                <button
                                  type="button"
                                  onClick={() => {
                                    const copy = policyForm.visualRules.filter(
                                      (_, rIdx) => rIdx !== idx,
                                    );
                                    setPolicyForm({ ...policyForm, visualRules: copy });
                                  }}
                                  className="p-2 text-slate-400 hover:text-red-600 rounded bg-white border border-slate-200 hover:border-red-100 transition shadow-sm"
                                >
                                  <X className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            ))}

                            <button
                              type="button"
                              onClick={() => {
                                setPolicyForm({
                                  ...policyForm,
                                  visualRules: [
                                    ...policyForm.visualRules,
                                    { field: "Stage", operator: "equals", value: "" },
                                  ],
                                });
                              }}
                              className="text-[10px] font-bold text-slate-800 bg-white hover:bg-slate-50 border border-slate-200 px-3 py-1.5 rounded flex items-center gap-1 shadow-sm mt-1 transition"
                            >
                              ➕ Add Condition Row
                            </button>
                          </div>

                          {/* Plain English Generation */}
                          <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 text-[10px] font-semibold text-slate-600">
                            <span className="text-slate-400 font-bold uppercase tracking-wider block mb-1 text-[8px]">
                              Rule English Logic
                            </span>
                            Trigger policy if:{" "}
                            <span className="text-indigo-900 font-extrabold italic">
                              {policyForm.visualRules.length === 0
                                ? "No rules configured."
                                : policyForm.visualRules
                                    .map(
                                      (r) =>
                                        `[${r.field} ${r.operator} ${r.operator === "is empty" ? "" : `'${r.value}'`}]`,
                                    )
                                    .join(` ${policyForm.conjunction} `)}
                            </span>
                          </div>
                        </div>

                        {/* Enforcement Level section */}
                        <div className="space-y-3 pt-4 border-t border-slate-100">
                          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                            Enforcement Level
                          </label>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <label
                              onClick={() =>
                                setPolicyForm({ ...policyForm, enforcementMode: "Soft Rule" })
                              }
                              className={`p-3.5 rounded-xl border flex gap-3 cursor-pointer transition text-left duration-200 ${
                                policyForm.enforcementMode === "Soft Rule"
                                  ? "border-indigo-600 bg-indigo-50/10 ring-2 ring-indigo-600/15"
                                  : "border-slate-200 bg-slate-50/30 hover:bg-slate-50"
                              }`}
                            >
                              <div className="pt-0.5">
                                <input
                                  type="radio"
                                  name="enforcementLevel"
                                  checked={policyForm.enforcementMode === "Soft Rule"}
                                  onChange={() => {}}
                                  className="h-4 w-4 text-indigo-600 border-slate-300 focus:ring-indigo-500"
                                />
                              </div>
                              <div className="space-y-1">
                                <span className="font-bold text-slate-800 text-xs block">
                                  Soft Rule (Nudge & Flag)
                                </span>
                                <span className="text-[11px] text-slate-500 leading-normal block font-medium">
                                  Allow the CRM update, but flag the anomaly in the Command Center
                                  and have the AI nudge the AE to fix it.
                                </span>
                              </div>
                            </label>

                            <label
                              onClick={() =>
                                setPolicyForm({ ...policyForm, enforcementMode: "Hard Rule" })
                              }
                              className={`p-3.5 rounded-xl border flex gap-3 cursor-pointer transition text-left duration-200 ${
                                policyForm.enforcementMode === "Hard Rule"
                                  ? "border-indigo-600 bg-indigo-50/10 ring-2 ring-indigo-600/15"
                                  : "border-slate-200 bg-slate-50/30 hover:bg-slate-50"
                              }`}
                            >
                              <div className="pt-0.5">
                                <input
                                  type="radio"
                                  name="enforcementLevel"
                                  checked={policyForm.enforcementMode === "Hard Rule"}
                                  onChange={() => {}}
                                  className="h-4 w-4 text-indigo-600 border-slate-300 focus:ring-indigo-500"
                                />
                              </div>
                              <div className="space-y-1">
                                <span className="font-bold text-slate-800 text-xs block">
                                  Hard Rule (Block)
                                </span>
                                <span className="text-[11px] text-slate-500 leading-normal block font-medium">
                                  Prevent the Account Executive from saving the record until the
                                  required data is provided.
                                </span>
                              </div>
                            </label>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Intelligent Field view details */}
                    {policyType === "intelligent" && (
                      <div className="space-y-5 animate-fade-in text-left">
                        <div className="space-y-4 pt-3 border-t border-slate-100">
                          <div className="space-y-1 text-left">
                            <h4 className="text-[11px] font-bold text-slate-800 uppercase tracking-wider">
                              Intelligent Field Configuration
                            </h4>
                            <p className="text-[11px] text-slate-500">
                              Configure target field, set scanning channels, and establish write
                              autonomy level.
                            </p>
                          </div>

                          {/* Target Field Dropdown */}
                          <div className="space-y-2">
                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                              Target Field
                            </label>
                            <select
                              value={intelligentTargetField}
                              onChange={(e) => setIntelligentTargetField(e.target.value)}
                              className="w-full rounded-lg border border-slate-200 p-2.5 text-xs font-semibold text-slate-700 focus:ring-2 focus:ring-slate-900 outline-none bg-white"
                            >
                              <option value="Close Date">Close Date</option>
                              <option value="Next Step">Next Step</option>
                              <option value="Primary Decision Maker">Primary Decision Maker</option>
                              <option value="Champion">Champion</option>
                              <option value="Competitor">Competitor</option>
                              <option value="Economic Buyer">Economic Buyer</option>
                            </select>
                          </div>

                          {/* Allowed Data Sources Checkboxes */}
                          <div className="space-y-2">
                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                              Allowed Data Sources
                            </label>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              <label className="flex items-center gap-2.5 p-3 rounded-xl border border-slate-200 bg-slate-50/30 cursor-pointer hover:bg-slate-50 transition">
                                <input
                                  type="checkbox"
                                  checked={intelligentSources.gong}
                                  onChange={(e) =>
                                    setIntelligentSources({
                                      ...intelligentSources,
                                      gong: e.target.checked,
                                    })
                                  }
                                  className="rounded border-slate-350 text-indigo-600 focus:ring-indigo-500"
                                />
                                <div className="text-left text-xs">
                                  <span className="font-bold text-slate-700 flex items-center gap-1">
                                    🎙️ Gong Transcripts
                                  </span>
                                  <span className="text-[9px] text-slate-400 block font-semibold">
                                    Ingest and verify client and rep audio files
                                  </span>
                                </div>
                              </label>

                              <label className="flex items-center gap-2.5 p-3 rounded-xl border border-slate-200 bg-slate-50/30 cursor-pointer hover:bg-slate-50 transition">
                                <input
                                  type="checkbox"
                                  checked={intelligentSources.gmail}
                                  onChange={(e) =>
                                    setIntelligentSources({
                                      ...intelligentSources,
                                      gmail: e.target.checked,
                                    })
                                  }
                                  className="rounded border-slate-350 text-indigo-600 focus:ring-indigo-500"
                                />
                                <div className="text-left text-xs">
                                  <span className="font-bold text-slate-700 flex items-center gap-1">
                                    📧 Gmail Threads
                                  </span>
                                  <span className="text-[9px] text-slate-400 block font-semibold">
                                    Analyze customer emails and negotiations
                                  </span>
                                </div>
                              </label>

                              <label className="flex items-center gap-2.5 p-3 rounded-xl border border-slate-200 bg-slate-50/30 cursor-pointer hover:bg-slate-50 transition">
                                <input
                                  type="checkbox"
                                  checked={intelligentSources.calendar}
                                  onChange={(e) =>
                                    setIntelligentSources({
                                      ...intelligentSources,
                                      calendar: e.target.checked,
                                    })
                                  }
                                  className="rounded border-slate-350 text-indigo-600 focus:ring-indigo-500"
                                />
                                <div className="text-left text-xs">
                                  <span className="font-bold text-slate-700 flex items-center gap-1">
                                    📅 Calendar Invites
                                  </span>
                                  <span className="text-[9px] text-slate-400 block font-semibold">
                                    Sync invite lists, titles, and event desc
                                  </span>
                                </div>
                              </label>

                              <label className="flex items-center gap-2.5 p-3 rounded-xl border border-slate-200 bg-slate-50/30 cursor-pointer hover:bg-slate-50 transition">
                                <input
                                  type="checkbox"
                                  checked={intelligentSources.salesloft}
                                  onChange={(e) =>
                                    setIntelligentSources({
                                      ...intelligentSources,
                                      salesloft: e.target.checked,
                                    })
                                  }
                                  className="rounded border-slate-350 text-indigo-600 focus:ring-indigo-500"
                                />
                                <div className="text-left text-xs">
                                  <span className="font-bold text-slate-700 flex items-center gap-1">
                                    🚀 Salesloft Activities
                                  </span>
                                  <span className="text-[9px] text-slate-400 block font-semibold">
                                    Track cadence and engagement events
                                  </span>
                                </div>
                              </label>
                            </div>
                          </div>

                          {/* Agent Autonomy */}
                          <div className="space-y-3 pt-3 border-t border-slate-100">
                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                              Agent Autonomy
                            </label>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              <label
                                onClick={() =>
                                  setPolicyForm({
                                    ...policyForm,
                                    autonomyLevel: "Approval Required",
                                  })
                                }
                                className={`p-3.5 rounded-xl border flex gap-3 cursor-pointer transition text-left duration-200 ${
                                  policyForm.autonomyLevel === "Approval Required"
                                    ? "border-indigo-600 bg-indigo-50/10 ring-2 ring-indigo-600/15"
                                    : "border-slate-200 bg-slate-50/30 hover:bg-slate-50"
                                }`}
                              >
                                <div className="pt-0.5">
                                  <input
                                    type="radio"
                                    name="agentAutonomy"
                                    checked={policyForm.autonomyLevel === "Approval Required"}
                                    onChange={() => {}}
                                    className="h-4 w-4 text-indigo-600 border-slate-300 focus:ring-indigo-500"
                                  />
                                </div>
                                <div className="space-y-1">
                                  <span className="font-bold text-slate-800 text-xs block">
                                    Hybrid (Approval Required)
                                  </span>
                                  <p className="text-[11px] text-slate-500 leading-normal block font-medium">
                                    AI alerts and recommends field updates to humans before writing
                                    changes to the CRM. Otherwise requires human approval.
                                  </p>
                                </div>
                              </label>

                              <label
                                onClick={() =>
                                  setPolicyForm({
                                    ...policyForm,
                                    autonomyLevel: "Fully Autonomous",
                                  })
                                }
                                className={`p-3.5 rounded-xl border flex gap-3 cursor-pointer transition text-left duration-200 ${
                                  policyForm.autonomyLevel === "Fully Autonomous"
                                    ? "border-indigo-600 bg-indigo-50/10 ring-2 ring-indigo-600/15"
                                    : "border-slate-200 bg-slate-50/30 hover:bg-slate-50"
                                }`}
                              >
                                <div className="pt-0.5">
                                  <input
                                    type="radio"
                                    name="agentAutonomy"
                                    checked={policyForm.autonomyLevel === "Fully Autonomous"}
                                    onChange={() => {}}
                                    className="h-4 w-4 text-indigo-600 border-slate-300 focus:ring-indigo-500"
                                  />
                                </div>
                                <div className="space-y-1">
                                  <span className="font-bold text-slate-800 text-xs block">
                                    Always Auto-Update
                                  </span>
                                  <span className="text-[11px] text-slate-500 leading-normal block font-medium">
                                    AI directly writes verified updates to CRM fields automatically
                                    without human review.
                                  </span>
                                </div>
                              </label>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Exclusions / Exceptions Section */}
                    <div className="space-y-3 pt-3 border-t border-slate-100">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                        Policy Exceptions
                      </label>
                      <p className="text-[11px] text-slate-500">
                        Configure filter exclusions to bypass validation checks for certain accounts
                        or opportunities.
                      </p>

                      <div className="grid grid-cols-2 gap-3">
                        <label className="flex items-center gap-2.5 p-3 rounded-xl border border-slate-200 bg-slate-50/30 cursor-pointer hover:bg-slate-50 transition">
                          <input
                            type="checkbox"
                            checked={policyForm.exceptions.enterpriseOver1M}
                            onChange={(e) =>
                              setPolicyForm({
                                ...policyForm,
                                exceptions: {
                                  ...policyForm.exceptions,
                                  enterpriseOver1M: e.target.checked,
                                },
                              })
                            }
                            className="rounded border-slate-350 text-slate-900 focus:ring-slate-900"
                          />
                          <div className="text-left text-xs">
                            <span className="font-bold text-slate-700 block">
                              Enterprise deals over $1M
                            </span>
                            <span className="text-[9px] text-slate-400 block font-semibold">
                              Excludes high-profile strategic accounts
                            </span>
                          </div>
                        </label>

                        <label className="flex items-center gap-2.5 p-3 rounded-xl border border-slate-200 bg-slate-50/30 cursor-pointer hover:bg-slate-50 transition">
                          <input
                            type="checkbox"
                            checked={policyForm.exceptions.strategicAccounts}
                            onChange={(e) =>
                              setPolicyForm({
                                ...policyForm,
                                exceptions: {
                                  ...policyForm.exceptions,
                                  strategicAccounts: e.target.checked,
                                },
                              })
                            }
                            className="rounded border-slate-355 text-slate-900 focus:ring-slate-900"
                          />
                          <div className="text-left text-xs">
                            <span className="font-bold text-slate-700 block">
                              Strategic Key Accounts
                            </span>
                            <span className="text-[9px] text-slate-400 block font-semibold">
                              Bypass globally tagged VIP clients
                            </span>
                          </div>
                        </label>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <label className="flex items-center gap-2.5 p-3 rounded-xl border border-slate-200 bg-slate-50/30 cursor-pointer hover:bg-slate-50 transition">
                          <input
                            type="checkbox"
                            checked={policyForm.exceptions.renewals}
                            onChange={(e) =>
                              setPolicyForm({
                                ...policyForm,
                                exceptions: {
                                  ...policyForm.exceptions,
                                  renewals: e.target.checked,
                                },
                              })
                            }
                            className="rounded border-slate-355 text-slate-900 focus:ring-slate-900"
                          />
                          <div className="text-left text-xs">
                            <span className="font-bold text-slate-700 block">
                              Renewals & Upsells
                            </span>
                            <span className="text-[9px] text-slate-400 block font-semibold">
                              Apply rule to net-new pipeline only
                            </span>
                          </div>
                        </label>

                        <div className="p-2.5 rounded-xl border border-slate-200 bg-slate-50/30 space-y-1">
                          <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">
                            Specific sales teams
                          </span>
                          <input
                            type="text"
                            value={policyForm.exceptions.specificTeams}
                            onChange={(e) =>
                              setPolicyForm({
                                ...policyForm,
                                exceptions: {
                                  ...policyForm.exceptions,
                                  specificTeams: e.target.value,
                                },
                              })
                            }
                            placeholder="e.g. EMEA Enterprise"
                            className="w-full rounded border border-slate-200 p-1 text-[11px] font-semibold text-slate-750 focus:ring-1 focus:ring-slate-900 outline-none bg-white"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Governance Settings Section */}
                    <div className="space-y-3 pt-3 border-t border-slate-100">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                        Governance & Compliance Settings
                      </label>

                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <label className="text-[9px] text-slate-400 font-bold">
                            Policy Owner
                          </label>
                          <input
                            type="text"
                            value={policyForm.governance.owner}
                            onChange={(e) =>
                              setPolicyForm({
                                ...policyForm,
                                governance: { ...policyForm.governance, owner: e.target.value },
                              })
                            }
                            className="w-full rounded border border-slate-200 p-2 text-xs font-bold text-slate-700 bg-white outline-none"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-[9px] text-slate-400 font-bold">
                            Review Frequency
                          </label>
                          <select
                            value={policyForm.governance.reviewFrequency}
                            onChange={(e) =>
                              setPolicyForm({
                                ...policyForm,
                                governance: {
                                  ...policyForm.governance,
                                  reviewFrequency: e.target.value,
                                },
                              })
                            }
                            className="w-full rounded border border-slate-200 p-2 text-xs font-bold text-slate-700 bg-white outline-none"
                          >
                            <option value="Monthly">Monthly</option>
                            <option value="Quarterly">Quarterly</option>
                            <option value="Annually">Annually</option>
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <label className="text-[9px] text-slate-400 font-bold">
                            Alert Recipients
                          </label>
                          <input
                            type="text"
                            value={policyForm.governance.recipients}
                            onChange={(e) =>
                              setPolicyForm({
                                ...policyForm,
                                governance: {
                                  ...policyForm.governance,
                                  recipients: e.target.value,
                                },
                              })
                            }
                            className="w-full rounded border border-slate-200 p-2 text-xs font-semibold text-slate-700 bg-white outline-none"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-[9px] text-slate-400 font-bold">
                            Expiration Date
                          </label>
                          <input
                            type="date"
                            value={policyForm.governance.expirationDate}
                            onChange={(e) =>
                              setPolicyForm({
                                ...policyForm,
                                governance: {
                                  ...policyForm.governance,
                                  expirationDate: e.target.value,
                                },
                              })
                            }
                            className="w-full rounded border border-slate-200 p-2 text-xs font-semibold text-slate-700 bg-white outline-none"
                          />
                        </div>
                      </div>

                      <label className="flex items-center gap-2.5 p-3 rounded-xl border border-slate-200 bg-slate-50/30 cursor-pointer hover:bg-slate-50 transition">
                        <input
                          type="checkbox"
                          checked={policyForm.governance.auditLoggingEnabled}
                          onChange={(e) =>
                            setPolicyForm({
                              ...policyForm,
                              governance: {
                                ...policyForm.governance,
                                auditLoggingEnabled: e.target.checked,
                              },
                            })
                          }
                          className="rounded border-slate-350 text-slate-900 focus:ring-slate-900"
                        />
                        <div className="text-left text-xs">
                          <span className="font-bold text-slate-700 block">
                            Enable Audit trail Event Logging
                          </span>
                          <span className="text-[9px] text-slate-400 block font-semibold">
                            Force every action & edit to post to the system Event log
                          </span>
                        </div>
                      </label>
                    </div>
                  </div>
                )}

                {/* STEP 2 (Manual Mode) or STEP 3 (AI Mode): Upgraded Evidence Config & Confidence Bands */}
                {((creationMethod === "manual" && policyDrawerStep === 2) ||
                  (creationMethod === "ai" && policyDrawerStep === 3)) && (
                  <div className="space-y-6">
                    <div className="space-y-1">
                      <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                        Configurable Evidence Sources
                      </h3>
                      <p className="text-[11px] text-slate-500">
                        Optimize scanning scopes,priority bands, lookback windows, and inclusion
                        criteria for each input channel.
                      </p>
                    </div>

                    {/* Advanced Source Cards */}
                    <div className="space-y-3">
                      {[
                        { key: "crm", label: "Salesforce CRM System", icon: "📊" },
                        {
                          key: "transcripts",
                          label: "Meeting Transcripts (Gong/Chorus)",
                          icon: "🎙️",
                        },
                        { key: "emails", label: "Customer Email Threads", icon: "✉️" },
                        { key: "calendar", label: "Calendar Schedules & Organizers", icon: "🗓️" },
                        { key: "salesloft", label: "Salesloft Activities & Cadences", icon: "⚡" },
                      ].map((src) => {
                        const isEnabled =
                          policyForm.evidenceSources[
                            src.key as keyof typeof policyForm.evidenceSources
                          ];
                        const cfg = policyForm.sourcesConfig[
                          src.key as keyof typeof policyForm.sourcesConfig
                        ] || {
                          priority: "Secondary",
                          lookback: 30,
                          activityTypes: [],
                          inclusionRules: "",
                        };
                        return (
                          <div
                            key={src.key}
                            className={`p-4 rounded-xl border transition ${
                              isEnabled
                                ? "border-slate-900 bg-white ring-1 ring-slate-900/10 shadow-sm"
                                : "border-slate-200 bg-slate-50/50 opacity-70"
                            }`}
                          >
                            <div className="flex items-center justify-between mb-3">
                              <div className="flex items-center gap-2">
                                <span className="text-lg">{src.icon}</span>
                                <span className="text-xs font-bold text-slate-800">
                                  {src.label}
                                </span>
                              </div>
                              <button
                                type="button"
                                onClick={() =>
                                  setPolicyForm({
                                    ...policyForm,
                                    evidenceSources: {
                                      ...policyForm.evidenceSources,
                                      [src.key]: !isEnabled,
                                    },
                                  })
                                }
                                className={`rounded px-2 py-0.5 text-[9px] font-black uppercase tracking-wider transition ${
                                  isEnabled
                                    ? "bg-slate-900 text-white"
                                    : "bg-slate-200 text-slate-500"
                                }`}
                              >
                                {isEnabled ? "Active" : "Disabled"}
                              </button>
                            </div>

                            {isEnabled && (
                              <div className="grid grid-cols-2 gap-3 text-[10px] mt-2 border-t border-slate-100 pt-3 animate-fade-in">
                                <div className="space-y-1">
                                  <span className="text-slate-400 font-bold block">
                                    Scan Priority
                                  </span>
                                  <select
                                    value={cfg.priority}
                                    onChange={(e) => {
                                      const copy = { ...policyForm.sourcesConfig };
                                      const targetKey =
                                        src.key as keyof typeof policyForm.sourcesConfig;
                                      copy[targetKey] = {
                                        ...copy[targetKey],
                                        priority: e.target.value as
                                          "Primary" | "Secondary" | "Tertiary",
                                      };
                                      setPolicyForm({ ...policyForm, sourcesConfig: copy });
                                    }}
                                    className="rounded border border-slate-200 p-1 text-[11px] font-semibold text-slate-700 bg-white outline-none w-full"
                                  >
                                    <option value="Primary">Primary (Verified first)</option>
                                    <option value="Secondary">Secondary (Fallbacks)</option>
                                    <option value="Tertiary">Tertiary (Supplementary)</option>
                                  </select>
                                </div>

                                <div className="space-y-1">
                                  <span className="text-slate-400 font-bold block">
                                    Lookback Window (Days)
                                  </span>
                                  <input
                                    type="number"
                                    value={cfg.lookback}
                                    onChange={(e) => {
                                      const copy = { ...policyForm.sourcesConfig };
                                      const targetKey =
                                        src.key as keyof typeof policyForm.sourcesConfig;
                                      copy[targetKey] = {
                                        ...copy[targetKey],
                                        lookback: parseInt(e.target.value) || 30,
                                      };
                                      setPolicyForm({ ...policyForm, sourcesConfig: copy });
                                    }}
                                    className="rounded border border-slate-200 p-1 text-[11px] font-semibold text-slate-700 bg-white outline-none w-full"
                                  />
                                </div>

                                <div className="col-span-2 space-y-1">
                                  <span className="text-slate-400 font-bold block">
                                    Inclusion / Exclusion Domain Rules
                                  </span>
                                  <input
                                    type="text"
                                    value={cfg.inclusionRules}
                                    onChange={(e) => {
                                      const copy = { ...policyForm.sourcesConfig };
                                      const targetKey =
                                        src.key as keyof typeof policyForm.sourcesConfig;
                                      copy[targetKey] = {
                                        ...copy[targetKey],
                                        inclusionRules: e.target.value,
                                      };
                                      setPolicyForm({ ...policyForm, sourcesConfig: copy });
                                    }}
                                    placeholder="e.g. Exclude internal domains, Include customer replies only"
                                    className="rounded border border-slate-200 p-1 text-[11px] font-medium text-slate-700 bg-white outline-none w-full"
                                  />
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {/* Confidence Bands & Distribution Chart */}
                    <div className="space-y-4 pt-3 border-t border-slate-100">
                      <div className="flex justify-between items-center">
                        <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                          Confidence Threshold & Routing Bands
                        </h4>
                        <span className="text-xs font-black text-slate-900 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                          {policyForm.confidenceThreshold}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min="50"
                        max="99"
                        value={policyForm.confidenceThreshold}
                        onChange={(e) =>
                          setPolicyForm({
                            ...policyForm,
                            confidenceThreshold: parseInt(e.target.value),
                          })
                        }
                        className="w-full accent-slate-950"
                      />

                      {/* Sparkline Mock Distribution Graph */}
                      <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
                        <span className="text-[9px] font-black uppercase text-slate-400 tracking-wider block">
                          Estimated Accuracy Distribution Chart
                        </span>
                        <div className="flex items-end gap-1 h-12 pt-2">
                          {[20, 25, 45, 60, 80, 95, 85, 70, 50, 30, 20, 10, 5, 2, 1].map(
                            (val, idx) => (
                              <div
                                key={idx}
                                className={`flex-1 rounded-t transition ${idx * 6 > policyForm.confidenceThreshold ? "bg-slate-200" : "bg-slate-800"}`}
                                style={{ height: `${val}%` }}
                              />
                            ),
                          )}
                        </div>

                        {/* Three Bands Table */}
                        <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100 text-[10px]">
                          <div className="p-2 bg-emerald-50 border border-emerald-150 rounded-lg text-emerald-800 space-y-0.5">
                            <span className="font-bold block">
                              Above {policyForm.confidenceThreshold}%
                            </span>
                            <span className="font-black text-[9px] block">Auto Apply</span>
                            <span className="text-[9px] block leading-snug">
                              Writes suggestions directly into CRM fields.
                            </span>
                          </div>

                          <div className="p-2 bg-amber-50 border border-amber-150 rounded-lg text-amber-800 space-y-0.5">
                            <span className="font-bold block">
                              75% - {policyForm.confidenceThreshold}%
                            </span>
                            <span className="font-black text-[9px] block">Request Approval</span>
                            <span className="text-[9px] block leading-snug">
                              Routes to RevOps queues.
                            </span>
                          </div>

                          <div className="p-2 bg-slate-100 border border-slate-200 rounded-lg text-slate-500 space-y-0.5">
                            <span className="font-bold block">Below 75%</span>
                            <span className="font-black text-[9px] block">No Action</span>
                            <span className="text-[9px] block leading-snug">
                              Alert is suppressed to prevent clutter.
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* STEP 3 (Manual Mode) or STEP 4 (AI Mode): Upgraded Simulation & Rule Enforcement */}
                {((creationMethod === "manual" && policyDrawerStep === 3) ||
                  (creationMethod === "ai" && policyDrawerStep === 4)) && (
                  <div className="space-y-6">
                    {/* Policy Simulation Dashboard */}
                    <div className="space-y-3 bg-slate-50/50 p-4 rounded-xl border border-slate-200">
                      <div className="space-y-0.5">
                        <span className="text-[9px] font-black uppercase text-slate-400 tracking-wider block">
                          Policy Run Simulation (Live Preview)
                        </span>
                        <h4 className="text-xs font-bold text-slate-800">
                          Dry Run Metrics against historical CRM pipelines
                        </h4>
                      </div>

                      <div className="grid grid-cols-4 gap-2 text-center text-xs">
                        <div className="bg-white p-2.5 rounded-lg border border-slate-150">
                          <span className="text-slate-400 font-bold block text-[8px] uppercase">
                            Records Matched
                          </span>
                          <span className="text-sm font-black text-slate-800 mt-0.5 block">
                            164
                          </span>
                        </div>
                        <div className="bg-white p-2.5 rounded-lg border border-slate-150">
                          <span className="text-slate-400 font-bold block text-[8px] uppercase">
                            Auto-Fixes
                          </span>
                          <span className="text-sm font-black text-emerald-600 mt-0.5 block">
                            118
                          </span>
                        </div>
                        <div className="bg-white p-2.5 rounded-lg border border-slate-150">
                          <span className="text-slate-400 font-bold block text-[8px] uppercase">
                            Need Review
                          </span>
                          <span className="text-sm font-black text-amber-600 mt-0.5 block">46</span>
                        </div>
                        <div className="bg-white p-2.5 rounded-lg border border-slate-150">
                          <span className="text-slate-400 font-bold block text-[8px] uppercase">
                            Est. Accuracy
                          </span>
                          <span className="text-sm font-black text-indigo-700 mt-0.5 block">
                            96.8%
                          </span>
                        </div>
                      </div>

                      {/* Business Impact Estimation */}
                      <div className="bg-emerald-50 border border-emerald-200/50 p-3 rounded-lg text-emerald-800 text-[10px] font-semibold">
                        📈 **Forecast commitment reliability predicted to increase by 8.4%** across
                        all SMB & Mid-Market branches.
                      </div>
                    </div>

                    {/* 5 Sample Matching Records */}
                    <div className="space-y-2">
                      <span className="text-[9px] font-black uppercase text-slate-400 tracking-wider block">
                        5 Sample Matching CRM Records
                      </span>
                      <div className="rounded-xl border border-slate-200 overflow-hidden divide-y divide-slate-150 text-[10px]">
                        {[
                          {
                            account: "Acme Corporation",
                            stage: "Proposal",
                            gap: "Economic Buyer Missing",
                            sugg: "Assign Sarah Jenkins (Gong 94%)",
                          },
                          {
                            account: "Globex Inc",
                            stage: "Negotiation",
                            gap: "Primary Decision Maker Missing",
                            sugg: "Assign Dave Miller (Email 96%)",
                          },
                          {
                            account: "Umbrella Corp",
                            stage: "Discovery",
                            gap: "Competitor Field Empty",
                            sugg: "Assign 'Competitor X' (Transcript 88%)",
                          },
                          {
                            account: "Initech",
                            stage: "Proposal",
                            gap: "Stale Date (32 Days Stagnant)",
                            sugg: "Recommend Close Date update",
                          },
                          {
                            account: "Hooli LLC",
                            stage: "Negotiation",
                            gap: "Economic Buyer Mismatch",
                            sugg: "Align to Richard Hendricks (97%)",
                          },
                        ].map((row, idx) => (
                          <div
                            key={idx}
                            className="p-3 bg-white hover:bg-slate-50 flex items-center justify-between"
                          >
                            <div className="space-y-0.5 text-left">
                              <span className="font-bold text-slate-800">{row.account}</span>
                              <span className="text-slate-400 block text-[9px]">
                                Stage: {row.stage} • Gap: {row.gap}
                              </span>
                            </div>
                            <span className="text-[9px] font-semibold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-100">
                              Suggestion: {row.sugg}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* AI Explainability reasoning Panel */}
                    <div className="space-y-3 pt-3 border-t border-slate-100">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                        AI Explainability Reasoning Preview
                      </span>
                      <div className="space-y-3 text-[10px]">
                        {[
                          {
                            step: "1. Pipeline Filter Scopes",
                            desc: "Filters CRM Opportunities moving between Proposal & Negotiation, excluding strategic key accounts.",
                          },
                          {
                            step: "2. Evidence Scan & Extraction",
                            desc: "Scrapes Gong recordings & inbound Gmail threads from last 60 days to match Economic Buyer entities.",
                          },
                          {
                            step: "3. Routing & Enforcement",
                            desc: "If inferred Economic Buyer confidence exceeds 95% threshold, auto-fill field. Else, flags warning to AE.",
                          },
                        ].map((node, nIdx) => (
                          <div key={nIdx} className="flex gap-3">
                            <div className="h-5 w-5 rounded-full bg-slate-900 text-white font-bold flex items-center justify-center shrink-0">
                              {nIdx + 1}
                            </div>
                            <div className="space-y-0.5 text-left pt-0.5">
                              <span className="font-bold text-slate-750 block">{node.step}</span>
                              <span className="text-slate-500 leading-normal block">
                                {node.desc}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Enforcement selector */}
                    <div className="space-y-3 pt-3 border-t border-slate-100">
                      <div className="space-y-1">
                        <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                          Enforcement Mode
                        </h3>
                        <p className="text-[11px] text-slate-500">
                          Choose validation block behaviors for AE progression.
                        </p>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        {[
                          {
                            mode: "Hard Rule",
                            description:
                              "Blocks the stage change entirely until missing elements are updated.",
                            previewTitle: "AE Stage Block Flow",
                            previewSteps: [
                              "AE attempts to move Proposal → Negotiation",
                              "Stage movement BLOCKED by validation gate",
                              "AI identifies suggested value & reveals widget",
                              "AE accepts suggestion to complete transition",
                            ],
                          },
                          {
                            mode: "Soft Rule",
                            description:
                              "Allows the change but warns the AE with instant suggestions.",
                            previewTitle: "AE Alert & Prompt Flow",
                            previewSteps: [
                              "AE moves Proposal → Negotiation",
                              "Warning logs: 'Primary Decision Maker missing'",
                              "AI prompts: 'Identified Sarah Johnson (96% conf)'",
                              "AE clicks 'Accept' or continues anyway",
                            ],
                          },
                        ].map((item) => {
                          const isSelected = policyForm.enforcementMode === item.mode;
                          return (
                            <button
                              key={item.mode}
                              onClick={() =>
                                setPolicyForm({
                                  ...policyForm,
                                  enforcementMode: item.mode as "Hard Rule" | "Soft Rule",
                                })
                              }
                              className={`text-left p-4 rounded-xl border transition flex flex-col justify-between ${
                                isSelected
                                  ? "border-slate-900 bg-white ring-2 ring-slate-900 shadow-md"
                                  : "border-slate-200 bg-slate-50 hover:bg-slate-100"
                              }`}
                            >
                              <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                  <span className="text-xs font-black text-slate-800">
                                    {item.mode}
                                  </span>
                                  <div
                                    className={`h-4 w-4 rounded-full border flex items-center justify-center ${isSelected ? "border-slate-900" : "border-slate-300"}`}
                                  >
                                    {isSelected && (
                                      <div className="h-2 w-2 rounded-full bg-slate-900" />
                                    )}
                                  </div>
                                </div>
                                <p className="text-[10px] text-slate-500 leading-normal font-medium">
                                  {item.description}
                                </p>
                              </div>

                              <div className="mt-4 p-3 bg-slate-50/50 rounded-lg border border-slate-200/80 w-full text-left space-y-1">
                                <span className="text-[9px] font-black uppercase text-slate-400 tracking-wider block">
                                  {item.previewTitle}
                                </span>
                                <div className="space-y-1 text-[9px] text-slate-650 font-semibold pl-1 border-l border-indigo-400">
                                  {item.previewSteps.map((step, sIdx) => (
                                    <div key={sIdx} className="truncate">
                                      ↳ {step}
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                {/* STEP 4 (Manual Mode) or STEP 5 (AI Mode): Upgraded Review & Save */}
                {((creationMethod === "manual" && policyDrawerStep === 4) ||
                  (creationMethod === "ai" && policyDrawerStep === 5)) && (
                  <div className="space-y-5">
                    <div className="space-y-1">
                      <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                        Review Policy Summary
                      </h3>
                      <p className="text-[11px] text-slate-400">
                        Ready to activate the new RevOps rule.
                      </p>
                    </div>

                    <div className="rounded-xl border border-slate-200 bg-slate-50/20 divide-y divide-slate-100 text-xs">
                      <div className="p-4 grid grid-cols-3 gap-2">
                        <span className="font-bold text-slate-400">Policy Name:</span>
                        <span className="col-span-2 font-bold text-slate-800">
                          {policyForm.policyName}
                        </span>
                      </div>
                      <div className="p-4 grid grid-cols-3 gap-2">
                        <span className="font-bold text-slate-400">Scope:</span>
                        <span className="col-span-2 font-semibold text-slate-700">
                          {policyForm.scopeObject} ({policyForm.scopePipeline}) • Stage:{" "}
                          {policyForm.scopeTransition}
                        </span>
                      </div>
                      <div className="p-4 grid grid-cols-3 gap-2">
                        <span className="font-bold text-slate-400">Detection Logic:</span>
                        <span className="col-span-2 font-semibold text-slate-650">
                          Trigger logic conjunction: {policyForm.conjunction} <br />
                          {policyForm.visualRules.map((r, i) => (
                            <span key={i} className="block mt-0.5 text-indigo-900">
                              • {r.field} {r.operator} {r.value}
                            </span>
                          ))}
                        </span>
                      </div>
                      <div className="p-4 grid grid-cols-3 gap-2">
                        <span className="font-bold text-slate-400">Enforcement & Mode:</span>
                        <span className="col-span-2 flex items-center gap-1.5">
                          <span className="rounded bg-slate-900 text-white font-bold text-[10px] px-1.5 py-0.5">
                            {policyForm.enforcementMode}
                          </span>
                          <span className="text-slate-450">•</span>
                          <span className="font-semibold text-slate-700">
                            {policyForm.autonomyLevel}
                          </span>
                        </span>
                      </div>
                      {policyType === "intelligent" && (
                        <div className="p-4 grid grid-cols-3 gap-2">
                          <span className="font-bold text-slate-400">AI Enhanced Fields:</span>
                          <span className="col-span-2 font-bold text-indigo-700">
                            {policyForm.intelligentFields
                              .filter((f) => f.enabled)
                              .map((f) => f.name)
                              .join(", ") || "None"}
                          </span>
                        </div>
                      )}
                      <div className="p-4 grid grid-cols-3 gap-2">
                        <span className="font-bold text-slate-400">Active Exclusions:</span>
                        <span className="col-span-2 font-bold text-slate-700">
                          {Object.entries(policyForm.exceptions)
                            .filter(([_, enabled]) => enabled === true)
                            .map(([key]) => key)
                            .join(", ") || "None"}
                        </span>
                      </div>
                      <div className="p-4 grid grid-cols-3 gap-2">
                        <span className="font-bold text-slate-400">Governance Settings:</span>
                        <span className="col-span-2 font-semibold text-slate-600">
                          Owner: {policyForm.governance.owner} • Review:{" "}
                          {policyForm.governance.reviewFrequency} • Alerts:{" "}
                          {policyForm.governance.recipients}
                        </span>
                      </div>
                    </div>

                    {/* Simulation results summary */}
                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2">
                      <span className="text-[9px] font-black uppercase text-slate-400 tracking-wider block">
                        Dry Run Verification Stats
                      </span>
                      <div className="grid grid-cols-3 gap-3 text-center text-xs font-bold text-slate-800">
                        <div>
                          <span className="text-slate-400 font-medium block text-[8px]">
                            Matched Accounts
                          </span>
                          <span>164</span>
                        </div>
                        <div>
                          <span className="text-slate-400 font-medium block text-[8px]">
                            Auto Fixes
                          </span>
                          <span className="text-emerald-700">118</span>
                        </div>
                        <div>
                          <span className="text-slate-400 font-medium block text-[8px]">
                            Est. Accuracy
                          </span>
                          <span className="text-indigo-700">96.8%</span>
                        </div>
                      </div>
                    </div>

                    {/* Impact Estimation Card */}
                    <div className="bg-emerald-50 border border-emerald-250 p-4 rounded-xl space-y-2">
                      <h4 className="text-[10px] font-black uppercase text-emerald-800 tracking-wider">
                        Estimated Business Impact
                      </h4>
                      <ul className="space-y-1 text-xs text-emerald-700 font-semibold">
                        <li>• Applies directly to ~164 active deal pipelines</li>
                        <li>• Forecast commitment reliability is expected to rise by 8.4%</li>
                        <li>• Auto-fills an estimated 132 fields using unstructured data</li>
                      </ul>
                    </div>
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="px-6 py-4 border-t border-slate-100 bg-slate-50/50 flex items-center justify-between">
                <button
                  onClick={() => {
                    if (policyDrawerStep === 1) {
                      setIsPolicyDrawerOpen(false);
                    } else if (
                      creationMethod === "manual" &&
                      policyDrawerStep === 3 &&
                      policyType === "stage_gate"
                    ) {
                      setPolicyDrawerStep(1);
                    } else if (
                      creationMethod === "ai" &&
                      policyDrawerStep === 4 &&
                      policyType === "stage_gate"
                    ) {
                      setPolicyDrawerStep(2);
                    } else {
                      setPolicyDrawerStep((prev) => prev - 1);
                    }
                  }}
                  className="rounded border border-slate-200 bg-white hover:bg-slate-50 font-bold text-xs px-4 py-2 text-slate-600 transition"
                >
                  {policyDrawerStep === 1 ? "Cancel" : "Back"}
                </button>

                <div className="flex gap-2">
                  {policyDrawerStep < (creationMethod === "manual" ? 4 : 5) ? (
                    creationMethod === "ai" && policyDrawerStep === 1 ? null : (
                      <button
                        onClick={() => {
                          if (
                            creationMethod === "manual" &&
                            policyDrawerStep === 1 &&
                            policyType === "stage_gate"
                          ) {
                            setPolicyDrawerStep(3);
                          } else if (
                            creationMethod === "ai" &&
                            policyDrawerStep === 2 &&
                            policyType === "stage_gate"
                          ) {
                            setPolicyDrawerStep(4);
                          } else {
                            setPolicyDrawerStep((prev) => prev + 1);
                          }
                        }}
                        className="rounded bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs px-5 py-2 flex items-center gap-1.5 shadow transition"
                      >
                        <span>Continue</span>
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    )
                  ) : (
                    <>
                      <button
                        onClick={() => handleSavePolicy(false)}
                        className="rounded border border-slate-200 bg-white hover:bg-slate-50 font-bold text-xs px-4 py-2 text-slate-600 transition"
                      >
                        Save Draft
                      </button>
                      <button
                        onClick={() => handleSavePolicy(true)}
                        className="rounded bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs px-5 py-2 shadow transition"
                      >
                        Enable Policy
                      </button>
                    </>
                  )}
                </div>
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
        <div className="fixed inset-0 z-50 overflow-hidden text-slate-800 font-sans flex items-center justify-center p-4 sm:p-6">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm transition-opacity animate-fade-in"
            onClick={() => setIsCopilotDrawerOpen(false)}
          />

          <div className="relative w-full max-w-xl bg-white border border-slate-200 rounded-2xl shadow-2xl flex flex-col justify-between animate-scale-up max-h-[90vh] overflow-hidden z-10">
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
              {/* 🤖 Message 1 (AI Initial Greeting) - Always visible */}
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-indigo-600 shrink-0 flex items-center justify-center text-white font-extrabold text-[10px] shadow">
                  🤖
                </div>
                <div className="bg-slate-50 border border-slate-200 rounded-2xl rounded-tl-none p-4 shadow-sm text-left max-w-[88%] space-y-3">
                  <p className="text-xs font-semibold text-slate-800 leading-relaxed font-sans">
                    Hello Kevin. I found{" "}
                    <strong className="text-indigo-600 font-extrabold">2 data issues</strong> that
                    are inflating your commit pipeline.
                  </p>
                  <p className="text-[11px] text-slate-500 leading-relaxed font-sans font-medium">
                    I can explain why these deals are at risk, show you the transcript evidence, or
                    propose the corrected data directly. What would you like to do?
                  </p>
                </div>
              </div>

              {/* 🎯 "Fix issues" action chip right under the message list when copilotStep is 0 */}
              {copilotStep === 0 && (
                <div className="pl-11 flex justify-start">
                  <button
                    onClick={() => {
                      setCopilotStep(1);
                    }}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs rounded-xl shadow-sm hover:shadow-indigo-500/10 flex items-center gap-1.5 transition cursor-pointer"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-white" />
                    <span>✨ Fix issues</span>
                  </button>
                </div>
              )}

              {/* 👤 User responded: Fix issues */}
              {copilotStep >= 1 && (
                <div className="flex justify-end">
                  <div className="bg-indigo-600 text-white border border-indigo-500/10 rounded-2xl rounded-tr-none px-4 py-2.5 text-xs font-semibold max-w-[80%] text-left shadow-sm font-sans">
                    ✨ Fix issues
                  </div>
                </div>
              )}

              {/* 🤖 Issue 1 Content (Verizon Global) */}
              {copilotStep >= 1 && (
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
                      className={`bg-white border rounded-xl p-3.5 space-y-2 shadow-2xs text-left transition-all ${issue1Action ? "border-emerald-200 bg-emerald-50/10" : "border-red-200"}`}
                    >
                      <div className="flex justify-between items-start gap-2">
                        <div className="space-y-0.5">
                          <span className="font-extrabold text-slate-900 text-xs block">
                            Verizon Global Expansion
                          </span>
                          <a
                            href="/crm/record-verizon-close-date"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-0.5 text-[9px] font-black text-indigo-600 hover:text-indigo-800 hover:underline transition"
                          >
                            View CRM Record <ExternalLink className="h-2.5 w-2.5" />
                          </a>
                        </div>
                        <div className="flex flex-col items-end gap-1 shrink-0">
                          <span className="text-[9px] font-black text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-100 flex items-center gap-0.5 uppercase">
                            <Sparkles className="h-2.5 w-2.5 text-emerald-600" />
                            98% Confidence
                          </span>
                          <span className="text-[9px] font-black text-rose-600 bg-rose-50 px-2 py-0.5 rounded border border-rose-100 uppercase">
                            Critical Issue
                          </span>
                        </div>
                      </div>
                      <div className="text-[10px] text-indigo-600 font-bold uppercase tracking-wider">
                        Close Date Inaccurate
                      </div>
                      <div className="text-[11px] text-slate-600 space-y-1">
                        <div>
                          <strong className="text-slate-800">Current CRM close date:</strong>{" "}
                          <span className="line-through text-slate-400">June 30, 2026</span>
                        </div>
                        <div>
                          <strong className="text-slate-800">Proposed real close date:</strong>{" "}
                          <span className="text-emerald-600 font-bold bg-emerald-50 px-1 rounded">
                            Sept 30, 2026
                          </span>
                        </div>
                      </div>
                      <div className="bg-slate-50 p-2 border border-slate-150 rounded font-sans text-[10px] leading-relaxed text-slate-500 mt-2">
                        <div className="flex justify-between items-center mb-1">
                          <span className="font-bold text-[9px] text-slate-400 uppercase tracking-wide">
                            Source Traceability (Gong Sync):
                          </span>
                          <a
                            href="/activities/gong-transcript-verizon"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-0.5 text-[9px] font-black text-indigo-650 hover:text-indigo-800 hover:underline transition"
                          >
                            View Source <ExternalLink className="h-2.5 w-2.5" />
                          </a>
                        </div>
                        <div className="italic font-mono text-[9px] text-slate-600 bg-white p-1 border border-slate-100 rounded">
                          transcript-sales-sync-2026-07-12.txt (Line 42)
                        </div>
                        <p className="mt-1">
                          "Pepper Potts: We will definitely sign around late September, probably
                          Sept 30th once our legal team finishes review."
                        </p>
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
                              <span className="text-slate-400">New Value:</span> Sept 30, 2026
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
                    </div>

                    {/* Issue 1 Action Buttons */}
                    {issue1Action === null && (
                      <div className="pt-2 border-t border-slate-100 flex flex-col gap-2">
                        <button
                          onClick={() => {
                            setIssue1Action("approve");
                            setCopilotStep(2);
                            setTimeout(() => {
                              setCopilotStep(3);
                            }, 1300);
                          }}
                          className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs rounded-xl shadow-xs transition flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Check className="h-3.5 w-3.5 text-white" />
                          <span>Approve AI Suggestion</span>
                        </button>
                        <button
                          onClick={() => {
                            setIssue1Action("nudge");
                            setCopilotStep(2);
                            setTimeout(() => {
                              setCopilotStep(3);
                            }, 1300);
                          }}
                          className="w-full py-2 bg-white hover:bg-slate-50 text-slate-700 font-extrabold text-xs rounded-xl border border-slate-200 transition flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Send className="h-3 w-3 text-slate-500" />
                          <span>Nudge AE to Fix</span>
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
                        : "Nudged AE for Verizon"}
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
                    <p className="text-xs font-bold text-slate-800 leading-relaxed">
                      Here is the second data issue regarding{" "}
                      <strong className="text-slate-900">Globex Cloud Trial</strong>:
                    </p>

                    {/* Globex Card */}
                    <div
                      className={`bg-white border rounded-xl p-3.5 space-y-2 shadow-2xs text-left transition-all ${issue2Action ? "border-emerald-200 bg-emerald-50/10" : "border-amber-200"}`}
                    >
                      <div className="flex justify-between items-start gap-2">
                        <div className="space-y-0.5">
                          <span className="font-extrabold text-slate-900 text-xs block">
                            Globex Cloud Trial
                          </span>
                          <a
                            href="/crm/record-globex-next-steps"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-0.5 text-[9px] font-black text-indigo-600 hover:text-indigo-800 hover:underline transition"
                          >
                            View CRM Record <ExternalLink className="h-2.5 w-2.5" />
                          </a>
                        </div>
                        <div className="flex flex-col items-end gap-1 shrink-0">
                          <span className="text-[9px] font-black text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-100 flex items-center gap-0.5 uppercase">
                            <Sparkles className="h-2.5 w-2.5 text-emerald-600" />
                            96% Confidence
                          </span>
                          <span className="text-[9px] font-black text-amber-600 bg-amber-50 px-2 py-0.5 rounded border border-amber-100 uppercase">
                            Medium Priority
                          </span>
                        </div>
                      </div>
                      <div className="text-[10px] text-indigo-600 font-bold uppercase tracking-wider">
                        Next Steps Missing
                      </div>
                      <div className="text-[11px] text-slate-600 space-y-1">
                        <div>
                          <strong className="text-slate-800">Current CRM next steps:</strong>{" "}
                          <span className="text-slate-400 italic">"Blank"</span>
                        </div>
                        <div>
                          <strong className="text-slate-800">Proposed next steps:</strong>{" "}
                          <span className="text-emerald-600 font-bold bg-emerald-50 px-1 rounded">
                            Send technical trial agreement
                          </span>
                        </div>
                      </div>
                      <div className="bg-slate-50 p-2 border border-slate-150 rounded font-sans text-[10px] leading-relaxed text-slate-500 mt-2">
                        <div className="flex justify-between items-center mb-1">
                          <span className="font-bold text-[9px] text-slate-400 uppercase tracking-wide">
                            Source Traceability (Email/Call):
                          </span>
                          <a
                            href="/activities/proposal-review-globex"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-0.5 text-[9px] font-black text-indigo-650 hover:text-indigo-800 hover:underline transition"
                          >
                            View Source <ExternalLink className="h-2.5 w-2.5" />
                          </a>
                        </div>
                        <div className="italic font-mono text-[9px] text-slate-600 bg-white p-1 border border-slate-100 rounded">
                          proposal-review-call-2026-07-15.txt (Line 89)
                        </div>
                        <p className="mt-1">
                          "AE: I will send over the customized technical trial agreement by Monday
                          morning."
                        </p>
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
                              <span className="text-slate-400">Approved By:</span> Kevin Chen
                            </div>
                            <div>
                              <span className="text-slate-400">Old Value:</span> [Blank]
                            </div>
                            <div>
                              <span className="text-slate-400">New Value:</span> Send technical
                              trial agreement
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
                    </div>

                    {/* Issue 2 Action Buttons */}
                    {issue2Action === null && (
                      <div className="pt-2 border-t border-slate-100 flex flex-col gap-2">
                        <button
                          onClick={() => {
                            setIssue2Action("approve");
                            setCopilotStep(4);
                            setTimeout(() => {
                              setCopilotStep(5);
                            }, 1300);
                          }}
                          className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs rounded-xl shadow-xs transition flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Check className="h-3.5 w-3.5 text-white" />
                          <span>Approve AI Suggestion</span>
                        </button>
                        <button
                          onClick={() => {
                            setIssue2Action("nudge");
                            setCopilotStep(4);
                            setTimeout(() => {
                              setCopilotStep(5);
                            }, 1300);
                          }}
                          className="w-full py-2 bg-white hover:bg-slate-50 text-slate-700 font-extrabold text-xs rounded-xl border border-slate-200 transition flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Send className="h-3 w-3 text-slate-500" />
                          <span>Nudge AE to Fix</span>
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
                        : "Nudged AE for Globex"}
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
                              setCopilotSelectedFixType("intelligent");
                              setIsFixCopilotModalOpen(true);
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
                              setCopilotSelectedFixType("stage_gate");
                              setIsFixCopilotModalOpen(true);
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
          const filteredEventLogs = initialEventLogs.filter((log) => {
            if (eventLogSearchQuery.trim() !== "") {
              const q = eventLogSearchQuery.toLowerCase();
              const matchSearch =
                log.dealName.toLowerCase().includes(q) ||
                log.field.toLowerCase().includes(q) ||
                log.rationale.toLowerCase().includes(q) ||
                log.actionType.toLowerCase().includes(q);
              if (!matchSearch) return false;
            }
            if (eventLogActionFilter !== "All" && log.actionType !== eventLogActionFilter) {
              return false;
            }
            if (eventLogActorFilter !== "All" && log.actor !== eventLogActorFilter) {
              return false;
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

              {/* Summary Chips */}
              <div className="flex flex-wrap items-center gap-2">
                {[
                  {
                    label: `${filteredEventLogs.length} Filtered Events`,
                    color: "bg-indigo-50 text-indigo-700 border-indigo-200",
                  },
                  {
                    label: "⚡ 64 AI Auto-Filled",
                    color: "bg-emerald-50 text-emerald-700 border-emerald-200",
                  },
                  {
                    label: "🤝 28 Admin Approved",
                    color: "bg-blue-50 text-blue-700 border-blue-200",
                  },
                  { label: "🚫 8 Human Rejected", color: "bg-red-50 text-red-700 border-red-200" },
                  {
                    label: "👤 10 Manual Updates",
                    color: "bg-slate-100 text-slate-600 border-slate-200",
                  },
                  {
                    label: "📨 2 Agent Nudges",
                    color: "bg-violet-50 text-violet-700 border-violet-200",
                  },
                ].map((chip) => (
                  <span
                    key={chip.label}
                    className={`inline-flex items-center rounded-full border px-3 py-1 text-[10px] font-bold ${chip.color}`}
                  >
                    {chip.label}
                  </span>
                ))}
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
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-[10px] font-black text-slate-500 uppercase tracking-wider">
                        <th className="px-4 py-3 whitespace-nowrap">Timestamp</th>
                        <th className="px-4 py-3 whitespace-nowrap">Action / Actor</th>
                        <th className="px-4 py-3 whitespace-nowrap">Record (Deal)</th>
                        <th className="px-4 py-3 whitespace-nowrap">Field Changed</th>
                        <th className="px-4 py-3 whitespace-nowrap">Data Delta (Before → After)</th>
                        <th className="px-4 py-3 whitespace-nowrap">Agent Rationale</th>
                        <th className="px-4 py-3 whitespace-nowrap text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredEventLogs.map((log) => {
                        let badgeClass = "";
                        let rowHoverClass = "";
                        let actionText = "";
                        const isRejected = log.actionType === "Human Rejected";
                        const isNudge = log.actionType === "Agent Nudge";

                        switch (log.actionType) {
                          case "AI Auto-Filled":
                            badgeClass = "bg-emerald-100 text-emerald-800 border-emerald-200";
                            rowHoverClass = "hover:bg-emerald-50/30";
                            actionText = "⚡ Auto-Filled (AI)";
                            break;
                          case "Admin Approved":
                            badgeClass = "bg-blue-100 text-blue-800 border-blue-200";
                            rowHoverClass = "hover:bg-blue-50/30";
                            actionText = "🤝 Admin Approved";
                            break;
                          case "Human Rejected":
                            badgeClass = "bg-red-100 text-red-800 border-red-200";
                            rowHoverClass = "hover:bg-red-50/30";
                            actionText = "🚫 Human Rejected";
                            break;
                          case "Manual Update":
                            badgeClass = "bg-slate-100 text-slate-700 border-slate-300";
                            rowHoverClass = "hover:bg-slate-50/60";
                            actionText = "👤 Manual Update";
                            break;
                          case "Agent Nudge":
                            badgeClass = "bg-violet-100 text-violet-800 border-violet-200";
                            rowHoverClass = "hover:bg-violet-50/30";
                            actionText = "📨 Agent Nudged AE";
                            break;
                        }

                        return (
                          <tr key={log.id} className={`${rowHoverClass} transition-colors group`}>
                            <td className="px-4 py-3.5 text-slate-500 font-medium whitespace-nowrap">
                              <div className="flex items-center gap-1.5">
                                <Clock className="h-3 w-3 text-slate-400 shrink-0" />
                                {log.timestamp}
                              </div>
                            </td>
                            <td className="px-4 py-3.5">
                              <span
                                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] font-bold ${badgeClass}`}
                              >
                                {actionText}
                              </span>
                            </td>
                            <td className="px-4 py-3.5">
                              <span className="font-bold text-slate-800">{log.dealName}</span>
                            </td>
                            <td className="px-4 py-3.5">
                              <span className="font-mono text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded border border-slate-200">
                                {log.field}
                              </span>
                            </td>
                            <td className="px-4 py-3.5">
                              {isNudge ? (
                                <span className="inline-flex items-center gap-1 text-amber-700 bg-amber-50 border border-amber-200 rounded px-1.5 py-0.5 text-[10px] font-bold">
                                  ⚠️ {log.before}
                                </span>
                              ) : (
                                <div className="flex items-center gap-1.5">
                                  <span className="text-slate-400 bg-slate-100 border border-slate-200 rounded px-1.5 py-0.5 text-[10px] font-semibold">
                                    {log.before}
                                  </span>
                                  <ArrowRight className="h-3 w-3 text-slate-400 shrink-0" />
                                  <span
                                    className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                                      isRejected
                                        ? "text-red-600 bg-red-50 border border-red-200 line-through"
                                        : log.actionType === "AI Auto-Filled"
                                          ? "text-emerald-700 bg-emerald-50 border border-emerald-200"
                                          : log.actionType === "Admin Approved"
                                            ? "text-blue-700 bg-blue-50 border border-blue-200"
                                            : "text-slate-700 bg-white border border-slate-300"
                                    }`}
                                  >
                                    {log.after}
                                  </span>
                                </div>
                              )}
                            </td>
                            <td className="px-4 py-3.5">
                              <span className="text-slate-600">
                                {log.rationale || <span className="text-slate-400 italic">--</span>}
                              </span>
                            </td>
                            <td className="px-4 py-3.5 text-right">
                              {log.actionType === "Human Rejected" ? (
                                <button
                                  onClick={() =>
                                    toast.info(
                                      `Opening rejection review log for ${log.dealName}...`,
                                    )
                                  }
                                  className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[10px] font-semibold text-indigo-600 hover:bg-indigo-50 hover:border-indigo-200 transition cursor-pointer"
                                >
                                  Review Log
                                </button>
                              ) : isNudge ? (
                                <button
                                  onClick={() =>
                                    toast.info(
                                      `Opening Slack message sent to AE for ${log.dealName}...`,
                                    )
                                  }
                                  className="rounded-md border border-violet-200 bg-violet-50 px-2.5 py-1 text-[10px] font-semibold text-violet-700 hover:bg-violet-100 hover:border-violet-300 transition cursor-pointer"
                                >
                                  View Message
                                </button>
                              ) : (
                                <button
                                  onClick={() =>
                                    toast.success(
                                      `${log.field} reverted to ${log.before} for ${log.dealName}`,
                                    )
                                  }
                                  className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[10px] font-semibold text-slate-600 hover:bg-slate-50 hover:border-slate-300 transition cursor-pointer"
                                >
                                  Revert
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                      {filteredEventLogs.length === 0 && (
                        <tr>
                          <td
                            colSpan={7}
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
                    Showing {filteredEventLogs.length} of {initialEventLogs.length} events · Sorted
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
