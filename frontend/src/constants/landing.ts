import type { IconType } from "react-icons";
import { LuBot, LuClipboardList, LuClock, LuZap } from "react-icons/lu";

// TODO: replace with the real Gmail address once the account is created
export const CONTACT_EMAIL = "repairsense.support@gmail.com";

export const NAV_LINKS = [
  { label: "About", href: "#about" },
  { label: "How It Works", href: "#how-it-works" },
  { label: "Contact", href: "#contact" },
];

export type Feature = {
  icon: IconType;
  title: string;
  description: string;
  comingSoon?: boolean;
};

export const FEATURES: Feature[] = [
  {
    icon: LuBot,
    title: "AI Categorization",
    description:
      "Reports are sorted into the right category automatically, so they reach the right people faster.",
    comingSoon: true,
  },
  {
    icon: LuZap,
    title: "Priority Levels",
    description:
      "Every request gets a priority, so urgent problems like network or electrical faults come first.",
  },
  {
    icon: LuClock,
    title: "Ticket Tracking",
    description:
      "Follow each request from Pending to In Progress to Resolved, without having to ask around.",
  },
  {
    icon: LuClipboardList,
    title: "Ticket History",
    description:
      "Look back at past requests and see what was reported, when, and how it was handled.",
  },
];

export const STEPS = [
  {
    title: "Submit a request",
    description:
      "Describe the problem, add its location, and attach a photo if you have one.",
  },
  {
    title: "Get it categorized",
    description:
      "Your request is sorted by category and given a priority level.",
  },
  {
    title: "Track until resolved",
    description:
      "Watch the status change from Pending to Resolved as the repair moves forward.",
  },
];

export type StatusKey = "pending" | "progress" | "resolved";

export type PreviewTicket = {
  title: string;
  category: string;
  location: string;
  status: string;
  statusKey: StatusKey;
};

// Sample data for the hero preview card (not real tickets)
export const PREVIEW_TICKETS: PreviewTicket[] = [
  {
    title: "Network Conflict",
    category: "IT / Network",
    location: "COT Building, Room 203",
    status: "Pending",
    statusKey: "pending",
  },
  {
    title: "Leaking Faucet",
    category: "Plumbing",
    location: "Library, 2nd Floor",
    status: "In Progress",
    statusKey: "progress",
  },
  {
    title: "Broken Chair",
    category: "Furniture",
    location: "CEAS Building, Room 101",
    status: "Resolved",
    statusKey: "resolved",
  },
];