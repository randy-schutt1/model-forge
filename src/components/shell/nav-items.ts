import {
  LayoutDashboard,
  Layers,
  ScrollText,
  Swords,
  ListChecks,
  Trophy,
  Wallet,
  Settings,
  type LucideIcon
} from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

export const NAV: NavItem[] = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/models", label: "Models", icon: Layers },
  { href: "/prompts", label: "Prompts", icon: ScrollText },
  { href: "/arena", label: "Battle Arena", icon: Swords },
  { href: "/results", label: "Results", icon: ListChecks },
  { href: "/leaderboard", label: "Leaderboard", icon: Trophy },
  { href: "/costs", label: "Costs", icon: Wallet },
  { href: "/settings", label: "Settings", icon: Settings }
];
