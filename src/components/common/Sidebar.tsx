import { NavLink } from "react-router-dom";
import { motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/utils/cn";

export interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  end?: boolean;
  badge?: number;
}

interface Props {
  items: NavItem[];
  id: string;
  collapsed?: boolean;
  compact?: boolean;
  onNavigate?: () => void;
}

export function SidebarNav({ items, id, collapsed, compact, onNavigate }: Props) {
  return (
    <nav className="flex flex-col gap-0.5">
      {items.map((it) => (
        <NavLink key={it.to} to={it.to} end={it.end} onClick={onNavigate} title={collapsed ? it.label : undefined}>
          {({ isActive }) => (
            <span
              className={cn(
                "relative flex items-center gap-3 rounded-lg px-3 font-display font-semibold transition-colors",
                compact ? "h-9 text-[13px]" : "h-10 text-sm",
                collapsed && "justify-center px-0",
                isActive ? "text-forest" : "text-muted hover:bg-sage/60 hover:text-ink"
              )}
            >
              {isActive && <motion.span layoutId={`${id}-pill`} className="absolute inset-0 rounded-lg bg-sage" transition={{ type: "spring", stiffness: 500, damping: 40 }} />}
              <it.icon className="relative h-[18px] w-[18px] shrink-0" strokeWidth={isActive ? 2.2 : 1.9} />
              {!collapsed && <span className="relative flex-1 truncate">{it.label}</span>}
              {!collapsed && it.badge ? <span className="num relative rounded-full bg-forest px-1.5 text-[11px] text-white">{it.badge}</span> : null}
            </span>
          )}
        </NavLink>
      ))}
    </nav>
  );
}
