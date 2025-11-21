"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { addDays, format } from "date-fns";
import {
  BarChart3,
  Calendar,
  ChevronDown,
  CirclePlus,
  Clock3,
  KanbanSquare,
  LayoutGrid,
  ListFilter,
  ListOrdered,
  Loader2,
  Search,
  Settings2,
  Sparkles,
  Table,
  Zap,
  Mail,
  MessageCircle,
  Linkedin,
  Building2,
} from "lucide-react";
import clsx from "clsx";

type WorkflowStage = "Investor" | "NDA" | "Matching" | "Chat" | "Closing";
type NDAStatus = "pending" | "sent" | "signed" | "expired";
type ChannelType = "whatsapp" | "email" | "linkedin";

type Channel = {
  type: ChannelType;
  connected: boolean;
  lastMessage?: Date;
  unreadCount?: number;
};

type InvestorRecord = {
  id: string;
  name: string;
  email: string;
  phone: string;
  status: WorkflowStage;
  channels: Channel[];
  matchedProperties: string[];
  ndaStatus: NDAStatus;
  lastActivity: Date;
  enrichmentScore: number;
  notes: string;
  source: "WhatsApp" | "Email" | "Form" | "LinkedIn";
  createdAt: Date;
};

type ActivityEntry = {
  id: string;
  title: string;
  detail: string;
  at: string;
};

type TimelineAction =
  | {
      type: "update";
      id: string;
      field: keyof InvestorRecord;
      value: InvestorRecord[keyof InvestorRecord];
      activity: string;
      detail?: string;
      highlightField?: keyof InvestorRecord;
    }
  | {
      type: "add";
      record: InvestorRecord;
      activity: string;
      detail?: string;
      highlightField?: keyof InvestorRecord;
    };

type Highlight = {
  recordId: string;
  field?: keyof InvestorRecord;
  scope: "row" | "cell";
  token: string;
};

const baseDate = new Date();

const INITIAL_RECORDS: InvestorRecord[] = [
  {
    id: "rec-1",
    name: "Sarah Chen",
    email: "sarah.chen@email.com",
    phone: "+1 (555) 123-4567",
    status: "Chat",
    channels: [
      { type: "whatsapp", connected: true, lastMessage: addDays(baseDate, -1), unreadCount: 2 },
      { type: "email", connected: true, lastMessage: addDays(baseDate, -2) },
      { type: "linkedin", connected: false },
    ],
    matchedProperties: ["Downtown Loft", "Riverside Condo"],
    ndaStatus: "signed",
    lastActivity: addDays(baseDate, -1),
    enrichmentScore: 85,
    notes: "Interested in multi-unit properties",
    source: "WhatsApp",
    createdAt: addDays(baseDate, -10),
  },
  {
    id: "rec-2",
    name: "Michael Rodriguez",
    email: "m.rodriguez@email.com",
    phone: "+1 (555) 234-5678",
    status: "Matching",
    channels: [
      { type: "whatsapp", connected: false },
      { type: "email", connected: true, lastMessage: addDays(baseDate, -3) },
      { type: "linkedin", connected: true, lastMessage: addDays(baseDate, -5) },
    ],
    matchedProperties: ["Industrial Warehouse"],
    ndaStatus: "signed",
    lastActivity: addDays(baseDate, -3),
    enrichmentScore: 72,
    notes: "Looking for commercial space",
    source: "Email",
    createdAt: addDays(baseDate, -8),
  },
  {
    id: "rec-3",
    name: "Emma Thompson",
    email: "emma.t@email.com",
    phone: "+1 (555) 345-6789",
    status: "Investor",
    channels: [
      { type: "whatsapp", connected: true, lastMessage: baseDate },
      { type: "email", connected: false },
      { type: "linkedin", connected: false },
    ],
    matchedProperties: [],
    ndaStatus: "pending",
    lastActivity: baseDate,
    enrichmentScore: 45,
    notes: "New inquiry from WhatsApp",
    source: "WhatsApp",
    createdAt: baseDate,
  },
  {
    id: "rec-4",
    name: "David Kim",
    email: "david.kim@email.com",
    phone: "+1 (555) 456-7890",
    status: "NDA",
    channels: [
      { type: "whatsapp", connected: false },
      { type: "email", connected: true, lastMessage: addDays(baseDate, -1) },
      { type: "linkedin", connected: false },
    ],
    matchedProperties: [],
    ndaStatus: "sent",
    lastActivity: addDays(baseDate, -1),
    enrichmentScore: 58,
    notes: "NDA sent, awaiting signature",
    source: "Email",
    createdAt: addDays(baseDate, -5),
  },
  {
    id: "rec-5",
    name: "Lisa Anderson",
    email: "lisa.a@email.com",
    phone: "+1 (555) 567-8901",
    status: "Closing",
    channels: [
      { type: "whatsapp", connected: true, lastMessage: addDays(baseDate, -2) },
      { type: "email", connected: true, lastMessage: addDays(baseDate, -1) },
      { type: "linkedin", connected: true, lastMessage: addDays(baseDate, -3) },
    ],
    matchedProperties: ["Luxury Penthouse"],
    ndaStatus: "signed",
    lastActivity: addDays(baseDate, -1),
    enrichmentScore: 95,
    notes: "Deal closing next week",
    source: "LinkedIn",
    createdAt: addDays(baseDate, -20),
  },
  {
    id: "rec-6",
    name: "James Wilson",
    email: "j.wilson@email.com",
    phone: "+1 (555) 678-9012",
    status: "Chat",
    channels: [
      { type: "whatsapp", connected: true, lastMessage: addDays(baseDate, -1), unreadCount: 1 },
      { type: "email", connected: true },
      { type: "linkedin", connected: false },
    ],
    matchedProperties: ["Suburban Office", "Retail Space"],
    ndaStatus: "signed",
    lastActivity: addDays(baseDate, -1),
    enrichmentScore: 78,
    notes: "Active conversation about office space",
    source: "WhatsApp",
    createdAt: addDays(baseDate, -12),
  },
  {
    id: "rec-7",
    name: "Maria Garcia",
    email: "maria.g@email.com",
    phone: "+1 (555) 789-0123",
    status: "Investor",
    channels: [
      { type: "whatsapp", connected: false },
      { type: "email", connected: true, lastMessage: addDays(baseDate, -1) },
      { type: "linkedin", connected: false },
    ],
    matchedProperties: [],
    ndaStatus: "pending",
    lastActivity: addDays(baseDate, -1),
    enrichmentScore: 52,
    notes: "Form submission from website",
    source: "Form",
    createdAt: addDays(baseDate, -2),
  },
  {
    id: "rec-8",
    name: "Robert Taylor",
    email: "r.taylor@email.com",
    phone: "+1 (555) 890-1234",
    status: "Matching",
    channels: [
      { type: "whatsapp", connected: false },
      { type: "email", connected: true },
      { type: "linkedin", connected: true, lastMessage: addDays(baseDate, -4) },
    ],
    matchedProperties: ["Warehouse District"],
    ndaStatus: "signed",
    lastActivity: addDays(baseDate, -4),
    enrichmentScore: 68,
    notes: "Matching to industrial properties",
    source: "LinkedIn",
    createdAt: addDays(baseDate, -7),
  },
];

const TIMELINE: TimelineAction[] = [
  {
    type: "update",
    id: "rec-3",
    field: "status",
    value: "NDA",
    activity: "NDA sent to Emma Thompson",
    detail: "Automation triggered NDA send after qualification.",
  },
  {
    type: "update",
    id: "rec-4",
    field: "ndaStatus",
    value: "signed",
    activity: "NDA signed by David Kim",
    detail: "Document signed and automatically logged.",
  },
  {
    type: "update",
    id: "rec-4",
    field: "status",
    value: "Matching",
    activity: "Moved David Kim to Matching stage",
    detail: "NDA signed, starting property matching.",
  },
  {
    type: "add",
    record: {
      id: "rec-9",
      name: "Jennifer Lee",
      email: "jennifer.lee@email.com",
      phone: "+1 (555) 901-2345",
      status: "Investor",
      channels: [
        { type: "whatsapp", connected: true, lastMessage: baseDate },
        { type: "email", connected: false },
        { type: "linkedin", connected: false },
      ],
      matchedProperties: [],
      ndaStatus: "pending",
      lastActivity: baseDate,
      enrichmentScore: 48,
      notes: "New investor captured from WhatsApp",
      source: "WhatsApp",
      createdAt: baseDate,
    },
    activity: "New investor captured: Jennifer Lee",
    detail: "Qualification engine enriched contact from WhatsApp.",
  },
  {
    type: "update",
    id: "rec-2",
    field: "matchedProperties",
    value: ["Industrial Warehouse", "Manufacturing Facility"],
    activity: "Matched Michael Rodriguez to additional properties",
    detail: "Matching engine found 2 new property matches.",
  },
  {
    type: "update",
    id: "rec-2",
    field: "status",
    value: "Chat",
    activity: "Started conversation with Michael Rodriguez",
    detail: "Property matches sent, investor engaged via email.",
  },
  {
    type: "update",
    id: "rec-6",
    field: "channels",
    value: [
      { type: "whatsapp", connected: true, lastMessage: baseDate, unreadCount: 0 },
      { type: "email", connected: true },
      { type: "linkedin", connected: false },
    ],
    activity: "New message from James Wilson via WhatsApp",
    detail: "Unified inbox logged conversation automatically.",
  },
  {
    type: "update",
    id: "rec-1",
    field: "matchedProperties",
    value: ["Downtown Loft", "Riverside Condo", "Urban Studio"],
    activity: "Matched Sarah Chen to Urban Studio",
    detail: "Matching engine detected interest in studio units.",
  },
  {
    type: "update",
    id: "rec-5",
    field: "status",
    value: "Closing",
    activity: "Deal closed: Lisa Anderson → Luxury Penthouse",
    detail: "Contract signed, deal moved to closing stage.",
  },
  {
    type: "update",
    id: "rec-9",
    field: "enrichmentScore",
    value: 65,
    activity: "Enrichment score updated for Jennifer Lee",
    detail: "LinkedIn and phone data auto-enriched.",
  },
  {
    type: "update",
    id: "rec-7",
    field: "status",
    value: "NDA",
    activity: "NDA sent to Maria Garcia",
    detail: "Automation sent NDA after initial qualification.",
  },
  {
    type: "update",
    id: "rec-8",
    field: "matchedProperties",
    value: ["Warehouse District", "Logistics Hub"],
    activity: "Matched Robert Taylor to Logistics Hub",
    detail: "Matching engine found additional property match.",
  },
  {
    type: "update",
    id: "rec-8",
    field: "status",
    value: "Chat",
    activity: "Started conversation with Robert Taylor",
    detail: "Investor engaged after property matches sent.",
  },
  {
    type: "add",
    record: {
      id: "rec-10",
      name: "Christopher Brown",
      email: "chris.brown@email.com",
      phone: "+1 (555) 012-3456",
      status: "Investor",
      channels: [
        { type: "whatsapp", connected: false },
        { type: "email", connected: true, lastMessage: baseDate },
        { type: "linkedin", connected: true, lastMessage: addDays(baseDate, -1) },
      ],
      matchedProperties: [],
      ndaStatus: "pending",
      lastActivity: baseDate,
      enrichmentScore: 55,
      notes: "New investor from LinkedIn",
      source: "LinkedIn",
      createdAt: baseDate,
    },
    activity: "New investor captured: Christopher Brown",
    detail: "LinkedIn profile automatically enriched and added.",
  },
  {
    type: "update",
    id: "rec-1",
    field: "channels",
    value: [
      { type: "whatsapp", connected: true, lastMessage: baseDate, unreadCount: 0 },
      { type: "email", connected: true, lastMessage: baseDate },
      { type: "linkedin", connected: true, lastMessage: addDays(baseDate, -1) },
    ],
    activity: "LinkedIn channel connected for Sarah Chen",
    detail: "Channel integration automatically connected LinkedIn.",
  },
];

const STAGE_STYLES: Record<WorkflowStage, string> = {
  Investor: "border border-blue-200 bg-blue-50 text-blue-700",
  NDA: "border border-amber-200 bg-amber-50 text-amber-700",
  Matching: "border border-purple-200 bg-purple-50 text-purple-700",
  Chat: "border border-green-200 bg-green-50 text-green-700",
  Closing: "border border-slate-200 bg-slate-100 text-slate-600",
};

const STAGE_DOTS: Record<WorkflowStage, string> = {
  Investor: "bg-blue-500",
  NDA: "bg-amber-500",
  Matching: "bg-purple-500",
  Chat: "bg-green-500",
  Closing: "bg-slate-400",
};

const GRID_TEMPLATE =
  "grid-cols-[80px_minmax(220px,2.1fr)_minmax(150px,1.15fr)_minmax(180px,1.2fr)_minmax(160px,1.05fr)_minmax(320px,2.2fr)]";

const HEADER_COLUMNS = [
  { label: "#", align: "center" as const },
  { label: "Investor", align: "left" as const },
  { label: "Stage", align: "left" as const },
  { label: "Channels", align: "left" as const },
  { label: "Match Score", align: "left" as const },
  { label: "Properties", align: "left" as const },
];

const INITIAL_ACTIVITY: ActivityEntry[] = [
  {
    id: "activity-1",
    title: "New investor captured from WhatsApp",
    detail: "Emma Thompson · Just now",
    at: "Just now",
  },
  {
    id: "activity-2",
    title: "NDA sent to David Kim",
    detail: "Automation · 2 min ago",
    at: "2 min ago",
  },
  {
    id: "activity-3",
    title: "Matched Sarah Chen to Downtown Loft",
    detail: "Matching Engine · 5 min ago",
    at: "5 min ago",
  },
];

let activityCounter = INITIAL_ACTIVITY.length;

function ChannelIndicator({ channels }: { channels: Channel[] }) {
  const getChannelIcon = (type: ChannelType, connected: boolean) => {
    const baseClass = clsx(
      "h-3.5 w-3.5 object-contain",
      !connected && "grayscale"
    );
    
    switch (type) {
      case "whatsapp":
        return (
          <img
            src="/images/tools/whatsapp.png"
            alt="WhatsApp"
            className={clsx(baseClass, "rounded")}
          />
        );
      case "email":
        return (
          <img
            src="/images/tools/gmail.png"
            alt="Email"
            className={baseClass}
          />
        );
      case "linkedin":
        return (
          <img
            src="/images/tools/linkedin.png"
            alt="LinkedIn"
            className={clsx(baseClass, "rounded")}
          />
        );
    }
  };

  const getChannelColor = (type: ChannelType) => {
    switch (type) {
      case "whatsapp":
        return "bg-green-100 border-green-200";
      case "email":
        return "bg-blue-100 border-blue-200";
      case "linkedin":
        return "bg-blue-100 border-blue-200";
    }
  };

  return (
    <div className="flex items-center gap-2">
      {channels.map((channel, idx) => (
        <div
          key={idx}
          className={clsx(
            "relative flex h-6 w-6 items-center justify-center rounded-full border overflow-visible",
            channel.connected
              ? getChannelColor(channel.type)
              : "bg-slate-200 border-slate-300",
          )}
          title={`${channel.type} ${channel.connected ? "connected" : "disconnected"}${
            channel.unreadCount ? ` · ${channel.unreadCount} unread` : ""
          }`}
        >
          <div className="h-full w-full overflow-hidden rounded-full flex items-center justify-center">
            {getChannelIcon(channel.type, channel.connected)}
          </div>
          {channel.unreadCount !== undefined && channel.unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 z-10 flex min-w-[16px] h-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-semibold leading-none text-white shadow-sm">
              {channel.unreadCount > 9 ? '9+' : channel.unreadCount}
            </span>
          )}
        </div>
      ))}
    </div>
  );
}

export default function Home() {
  const [records, setRecords] = useState<InvestorRecord[]>(INITIAL_RECORDS);
  const [activity, setActivity] = useState<ActivityEntry[]>(INITIAL_ACTIVITY);
  const [highlight, setHighlight] = useState<Highlight | null>(null);
  const [actionPointer, setActionPointer] = useState<number>(0);
  const highlightTimeout = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const interval = setInterval(() => {
      setActionPointer((current) => {
        const action = TIMELINE[current];
        if (!action) {
          return 0;
        }

        setRecords((prev) => applyAction(prev, action));
        setActivity((prev) => {
          const nextEntry = buildActivity(action);
          return [nextEntry, ...prev].slice(0, 6);
        });

        const recordId = action.type === "add" ? action.record.id : action.id;
        const scope: Highlight["scope"] =
          action.type === "add" ? "row" : "cell";
        const field =
          action.highlightField ?? (action.type === "add" ? "name" : action.field);

        setHighlight({
          recordId,
          field: scope === "cell" ? field : undefined,
          scope,
          token: `${recordId}-${String(field)}-${Date.now()}`,
        });

        if (highlightTimeout.current) {
          clearTimeout(highlightTimeout.current);
        }
        highlightTimeout.current = setTimeout(() => {
          setHighlight(null);
        }, 800);

        return (current + 1) % TIMELINE.length;
      });
    }, 1200);

    return () => {
      clearInterval(interval);
      if (highlightTimeout.current) {
        clearTimeout(highlightTimeout.current);
      }
    };
  }, []);

  const upcomingAction = useMemo(() => TIMELINE[actionPointer], [actionPointer]);

  const workspaceNav = useMemo(
    () => [
      { icon: LayoutGrid, label: "Dashboard", active: false },
      { icon: Table, label: "Investors", active: false },
      { icon: Zap, label: "Workflows", active: true },
      { icon: MessageCircle, label: "Unified Inbox", active: false },
      { icon: BarChart3, label: "Analytics", active: false },
    ],
    [],
  );

  const viewNav = useMemo(
    () => [
      { icon: KanbanSquare, label: "Kanban", active: false },
      { icon: Calendar, label: "Calendar", active: false },
      { icon: ListOrdered, label: "Summaries", active: false },
    ],
    [],
  );

  return (
    <div className="flex h-screen overflow-hidden text-sm text-slate-700">
      <aside className="hidden w-64 flex-col border-r border-[var(--stroke)] bg-white/75 backdrop-blur xl:flex">
        <div className="flex items-center gap-3 px-6 py-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#dce1f8] shadow-[0_10px_30px_-18px_rgba(220,225,248,0.85)]">
            <svg height="24px" width="24px" viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg">
              <path fill="#4056de" d="M320.707,0L37.037,69.971v417.625L320.447,512l154.516-26.258V62.568L320.707,0z M290.346,471.742
                l-92.584-7.974v-79.426l-55.086-0.677v75.36l-68.109-5.866V99.367l215.779-53.224V471.742z"/>
              <polygon fill="#4056de" points="271.25,76.933 226.537,86.32 226.537,138.956 271.25,131.246 	"/>
              <polygon fill="#4056de" points="118.574,112.033 87.416,118.622 87.416,164.818 118.574,159.469 	"/>
              <polygon fill="#4056de" points="190.012,95.942 150.426,104.23 150.426,153.027 190.012,146.202 	"/>
              <polygon fill="#4056de" points="118.576,203.184 87.416,207.448 87.416,253.722 118.576,250.622 	"/>
              <polygon fill="#4056de" points="190.012,192.792 150.426,198.154 150.426,246.952 190.012,243.052 	"/>
              <polygon fill="#4056de" points="271.25,181.04 226.537,187.097 226.537,238.911 271.25,234.506 	"/>
              <polygon fill="#4056de" points="271.25,286.135 226.537,288.889 226.537,340.702 271.25,339.6 	"/>
              <polygon fill="#4056de" points="190.012,291.476 150.426,293.914 150.426,342.712 190.012,341.737 	"/>
              <polygon fill="#4056de" points="118.574,296.198 87.416,298.136 87.416,344.409 118.574,343.634 	"/>
            </svg>
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900">Off-Market Agents</p>
            <p className="text-xs text-slate-500">CRM & Workflows</p>
          </div>
        </div>

        <nav className="mt-2 space-y-6 px-3">
          <div>
            <p className="mb-2 px-3 text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">Workspace</p>
            <div className="space-y-1">
              {workspaceNav.map(({ icon: Icon, label, active }) => (
                <button
                  key={label}
                  className={clsx(
                    "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm transition",
                    active
                      ? "bg-[#4056de] text-white shadow-[0_12px_28px_-18px_rgba(64,86,222,0.85)]"
                      : "text-slate-600 hover:bg-slate-100",
                  )}
                >
                  <Icon className="h-4 w-4" />
                  <span>{label}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-2 px-3 text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">Views</p>
            <div className="space-y-1">
              {viewNav.map(({ icon: Icon, label }) => (
                <button
                  key={label}
                  className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm text-slate-600 transition hover:bg-slate-100"
                >
                  <Icon className="h-4 w-4" />
                  <span>{label}</span>
                </button>
              ))}
            </div>
          </div>
        </nav>

        <div className="mt-auto border-t border-[var(--stroke)] px-6 py-5">
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/80 p-4 text-xs text-slate-500">
            <p className="font-medium text-slate-600">Workflow summary</p>
            <p className="mt-2 leading-5">
              Autopilot is managing investor workflows across 5 stages and syncing updates every few seconds.
            </p>
          </div>
        </div>
      </aside>

      <div className="flex flex-1 flex-col overflow-hidden">
        <header className="flex items-center justify-between border-b border-[var(--stroke)] bg-white/80 px-5 py-4 shadow-sm backdrop-blur">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:gap-6">
            <div>
                <div className="mt-1 flex items-center gap-2 text-slate-900">
                  <h1 className="text-xl font-semibold">Off-Market Agents</h1>
                  <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
              </div>
            </div>
          </div>

          <div className="hidden items-center gap-3 md:flex">
            <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-white/80 px-3 py-1.5 text-xs text-slate-500">
              <Search className="h-4 w-4 text-slate-400" />
              Search investors...
            </div>
            <button className="flex items-center gap-2 rounded-full border border-slate-200 bg-white/90 px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-100">
              <ListFilter className="h-4 w-4" />
              Filters
            </button>
            <button className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-900 px-4 py-1.5 text-xs font-medium text-white transition hover:bg-slate-800">
              <CirclePlus className="h-4 w-4" />
              New Workflow
            </button>
          </div>
        </header>

        <div className="flex flex-1 overflow-hidden">
          <main className="flex flex-1 flex-col gap-5 overflow-hidden px-5 py-6">
            <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--stroke)] bg-white/80 px-5 py-4 shadow-sm backdrop-blur">
              <div className="flex items-center gap-3">
                <div className="relative flex h-11 w-11 items-center justify-center rounded-xl bg-slate-900 text-white shadow-sm">
                  <Sparkles className="h-5 w-5" />
                  <span className="absolute -top-1 -right-1 inline-flex h-3.5 w-3.5">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-slate-400 opacity-75"></span>
                    <span className="relative inline-flex h-3.5 w-3.5 rounded-full bg-slate-500"></span>
                  </span>
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-900">Autopilot syncing</p>
                  <p className="text-xs text-slate-500">Investors progress through workflow stages automatically.</p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-500">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Auto-updating
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <Clock3 className="h-4 w-4 text-slate-400" />
                  Next update in 2s
                </div>
              </div>
            </section>

            <section className="flex flex-1 gap-5 overflow-hidden">
              <div className="flex-1 overflow-hidden rounded-2xl border border-[var(--stroke)] bg-white/85 shadow-sm">
                <div className="flex h-full flex-col">
                  <div className="flex-1 overflow-y-auto overflow-x-hidden">
                    <div
                      className={clsx(
                        "sticky top-0 z-10 grid border-b border-slate-100 bg-white/90 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-slate-400 backdrop-blur",
                        GRID_TEMPLATE,
                        "divide-x divide-slate-100",
                      )}
                    >
                      {HEADER_COLUMNS.map(({ label, align }, colIndex) => (
                        <div
                          key={label}
                          className={clsx(
                            "px-4",
                            align === "center"
                              ? "flex items-center justify-center text-center"
                              : "flex items-center",
                          )}
                        >
                          {label}
                        </div>
                      ))}
                    </div>

                    <AnimatePresence initial={false}>
                      {records.map((record, index) => {
                        const isRowHighlighted =
                          highlight?.scope === "row" && highlight.recordId === record.id;

                        return (
                          <motion.div
                            key={record.id}
                            layout
                            initial={{ opacity: 0, y: 12 }}
                            animate={{
                              opacity: 1,
                              y: 0,
                              backgroundColor: isRowHighlighted
                                ? "rgba(220, 225, 248, 0.9)"
                                : "rgba(255, 255, 255, 0.7)",
                              boxShadow: isRowHighlighted
                                ? "0 22px 44px -26px rgba(220, 225, 248, 0.55)"
                                : "none",
                            }}
                            exit={{ opacity: 0, y: -12 }}
                            transition={{
                              opacity: { duration: 0.25, ease: "easeInOut" },
                              y: { duration: 0.28, ease: "easeOut" },
                              backgroundColor: { duration: 0.25, ease: "easeInOut" },
                              boxShadow: { duration: 0.25, ease: "easeInOut" },
                            }}
                            className={clsx(
                              "grid border-b border-slate-100 backdrop-blur last:border-b-0",
                              GRID_TEMPLATE,
                              "divide-x divide-slate-100",
                              "hover:bg-slate-50/70",
                            )}
                          >
                            <div className="flex items-center justify-center px-4 py-3 text-xs font-medium text-slate-400">
                              {index + 1}
                            </div>

                            <TableCell
                              field="name"
                              highlight={highlight}
                              recordId={record.id}
                              render={(accent) => (
                                <div className="flex items-center gap-3">
                                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-200 text-xs font-semibold text-slate-600">
                                    {getInitials(record.name)}
                                  </div>
                                  <div className="flex flex-col">
                                    <span
                                      className={clsx(
                                        "text-sm font-semibold transition-colors duration-300",
                                        accent ? "text-[#2d42c4]" : "text-slate-900",
                                      )}
                                    >
                                      {record.name}
                                    </span>
                                    <span className="text-xs text-slate-400">{record.email}</span>
                                  </div>
                                </div>
                              )}
                            />

                            <TableCell
                              field="status"
                              highlight={highlight}
                              recordId={record.id}
                              render={(accent) => (
                                <span
                                  className={
                                    accent
                                      ? "inline-flex items-center gap-2 rounded-full border border-[#4056de] bg-[#4056de] px-3 py-[6px] text-[11px] font-medium lowercase tracking-[0.06em] text-white shadow-[0_10px_24px_-18px_rgba(64,86,222,0.75)] transition-colors duration-300"
                                      : clsx(
                                          "inline-flex items-center gap-2 rounded-full px-3 py-[6px] text-[11px] font-medium lowercase tracking-[0.06em] transition-colors duration-300",
                                          STAGE_STYLES[record.status],
                                        )
                                  }
                                >
                                  <span
                                    className={
                                      accent
                                        ? "inline-flex h-2 w-2 rounded-full bg-white transition-colors duration-300"
                                        : clsx(
                                            "inline-flex h-2 w-2 rounded-full transition-colors duration-300",
                                            STAGE_DOTS[record.status],
                                          )
                                    }
                                  ></span>
                                  {record.status === "NDA" ? "NDA" : record.status.charAt(0).toUpperCase() + record.status.slice(1).toLowerCase()}
                                </span>
                              )}
                            />

                            <TableCell
                              field="channels"
                              highlight={highlight}
                              recordId={record.id}
                              render={() => <ChannelIndicator channels={record.channels} />}
                            />

                            <ProgressCell
                              progress={record.enrichmentScore}
                              highlight={highlight}
                              recordId={record.id}
                            />

                            <TableCell
                              field="matchedProperties"
                              highlight={highlight}
                              recordId={record.id}
                              render={() => {
                                const properties = record.matchedProperties;
                                const hasProperties = properties.length > 0;
                                const additionalCount = properties.length - 1;
                                
                                return (
                                  <div className="flex flex-col gap-1">
                                    {hasProperties ? (
                                      <div className="flex items-center gap-1.5">
                                        <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs text-slate-600">
                                          <Building2 className="h-3 w-3" />
                                          {properties[properties.length - 1]}
                                        </span>
                                        {additionalCount > 0 && (
                                          <span className="text-xs font-medium text-slate-500">
                                            +{additionalCount}
                                          </span>
                                        )}
                                      </div>
                                    ) : (
                                      <span className="text-xs text-slate-400">No matches yet</span>
                                    )}
                                    <span className="text-xs text-slate-400">
                                      {format(record.lastActivity, "MMM d, h:mm a")}
                                    </span>
                                  </div>
                                );
                              }}
                            />
                          </motion.div>
                        );
                      })}
                    </AnimatePresence>
                  </div>
                </div>
              </div>

              <aside className="hidden w-80 flex-col gap-5 xl:flex">
                <div className="rounded-2xl border border-[var(--stroke)] bg-white/80 p-5 shadow-sm backdrop-blur">
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">Next workflow</p>
                  <h2 className="mt-3 text-base font-semibold text-slate-900">
                    {upcomingAction ? upcomingAction.activity : "Workflow cycle restarting"}
                  </h2>
                  <p className="mt-2 text-xs text-slate-500">
                    {upcomingAction?.detail ?? "Actions repeat to keep investors progressing through stages."}
                  </p>
                </div>

                <div className="flex-1 overflow-hidden rounded-2xl border border-[var(--stroke)] bg-white/80 shadow-sm">
                  <div className="border-b border-slate-100 px-5 py-4">
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">Activity feed</p>
                  </div>
                  <div className="flex flex-col gap-4 overflow-y-auto px-5 py-4">
                    {activity.map((entry) => (
                      <div key={entry.id} className="rounded-xl border border-slate-100 bg-white/60 p-4 shadow-[0_10px_30px_-24px_rgba(15,23,42,0.35)]">
                        <p className="text-xs font-semibold text-slate-400">{entry.at}</p>
                        <p className="mt-1 text-sm font-semibold text-slate-900">{entry.title}</p>
                        <p className="mt-1 text-xs text-slate-500">{entry.detail}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </aside>
            </section>
          </main>
        </div>
      </div>
    </div>
  );
}

function getInitials(name: string) {
  const parts = name.split(" ").filter(Boolean);
  if (parts.length === 0) return "";
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return (parts[0]![0]! + parts[parts.length - 1]![0]!).toUpperCase();
}

function applyAction(records: InvestorRecord[], action: TimelineAction): InvestorRecord[] {
  if (action.type === "update") {
    return records.map((record) => {
      if (record.id === action.id) {
        // Special handling for matchedProperties: append new properties instead of replacing
        if (action.field === "matchedProperties" && Array.isArray(action.value) && Array.isArray(record.matchedProperties)) {
          const existingProperties = record.matchedProperties;
          const newProperties = action.value as string[];
          // Merge arrays, keeping existing order and adding new ones at the end
          const merged = [...existingProperties];
          newProperties.forEach(prop => {
            if (!merged.includes(prop)) {
              merged.push(prop);
            }
          });
          return {
            ...record,
            [action.field]: merged,
          };
        }
        return {
          ...record,
          [action.field]: action.value,
        };
      }
      return record;
    });
  }

  const exists = records.some((record) => record.id === action.record.id);
  if (exists) {
    return records.map((record) =>
      record.id === action.record.id
        ? {
            ...record,
            ...action.record,
          }
        : record,
    );
  }

  const next = [action.record, ...records];
  return next.slice(0, 12);
}

function buildActivity(action: TimelineAction): ActivityEntry {
  const base = {
    id: `activity-${Date.now()}-${activityCounter++}`,
    at: "Now",
  } as const;

  if (action.type === "add") {
    return {
      ...base,
      title: action.activity,
      detail: action.detail ?? "Record generated automatically",
    };
  }

  return {
    ...base,
    title: action.activity,
    detail: action.detail ?? `Auto-updated ${String(action.field)} field`,
  };
}

function ProgressCell({
  progress,
  highlight,
  recordId,
}: {
  progress: number;
  highlight: Highlight | null;
  recordId: string;
}) {
  const [displayProgress, setDisplayProgress] = useState(progress);
  const prevProgressRef = useRef(progress);
  const isCellHighlight =
    highlight?.scope === "cell" &&
    highlight.recordId === recordId &&
    highlight.field === "enrichmentScore";
  const isRowHighlight =
    highlight?.scope === "row" && highlight.recordId === recordId;
  const accent = isCellHighlight || isRowHighlight;

  useEffect(() => {
    if (progress !== prevProgressRef.current) {
      const duration = 600;
      const steps = 20;
      const startProgress = prevProgressRef.current;
      const increment = (progress - startProgress) / steps;
      let current = startProgress;
      const interval = setInterval(() => {
        current += increment;
        if (
          (increment > 0 && current >= progress) ||
          (increment < 0 && current <= progress)
        ) {
          setDisplayProgress(progress);
          prevProgressRef.current = progress;
          clearInterval(interval);
        } else {
          setDisplayProgress(Math.round(current));
        }
      }, duration / steps);
      return () => clearInterval(interval);
    } else {
      prevProgressRef.current = progress;
    }
  }, [progress]);

  return (
    <div className="flex items-center border-l border-slate-100 px-4 py-3 text-sm">
      <div className="flex w-full items-center gap-3">
        <div className="h-2 flex-1 rounded-full bg-slate-200">
          <motion.div
            initial={false}
            animate={{
              width: `${displayProgress}%`,
            }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className={
              accent
                ? "h-2 rounded-full bg-[#4056de] transition-colors duration-300 shadow-[0_8px_20px_-16px_rgba(64,86,222,0.7)]"
                : "h-2 rounded-full bg-slate-700 transition-colors duration-300"
            }
          />
        </div>
        <motion.span
          key={displayProgress}
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className={clsx(
            "w-10 text-right text-xs font-semibold text-slate-500 transition-colors duration-300",
            accent ? "text-[#2d42c4]" : "",
          )}
        >
          {displayProgress}%
        </motion.span>
      </div>
    </div>
  );
}

function TableCell({
  render,
  recordId,
  field,
  highlight,
}: {
  render: (accent: boolean, cellHighlight: boolean) => React.ReactNode;
  recordId: string;
  field: keyof InvestorRecord;
  highlight: Highlight | null;
}) {
  const isCellHighlight =
    highlight?.scope === "cell" &&
    highlight.recordId === recordId &&
    highlight.field === field;
  const isRowHighlight =
    highlight?.scope === "row" && highlight.recordId === recordId;
  const accent = isCellHighlight || isRowHighlight;

  return (
    <motion.div
      layout
      className="flex items-center px-4 py-3 text-sm"
      animate={{
        backgroundColor: isCellHighlight ? "rgba(220, 225, 248, 1)" : "rgba(255, 255, 255, 0)",
        opacity: 1,
        boxShadow: isCellHighlight
          ? "inset 0 0 0 2px rgba(184, 192, 232, 0.6)"
          : "none",
      }}
      transition={{
        layout: { type: "spring", stiffness: 360, damping: 35 },
        backgroundColor: { duration: 0.25, ease: "easeInOut" },
        opacity: { duration: 0.25, ease: "easeInOut" },
        boxShadow: { duration: 0.25, ease: "easeInOut" },
      }}
    >
      {render(accent, isCellHighlight)}
    </motion.div>
  );
}
