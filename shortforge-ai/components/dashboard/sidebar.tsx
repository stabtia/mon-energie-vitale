"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Zap,
  LayoutDashboard,
  Plus,
  Video,
  Layers,
  Settings,
  LogOut,
  Sparkles,
  ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";

const navItems = [
  { href: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { href: "/create", icon: Plus, label: "Create Video", highlight: true },
  { href: "/videos", icon: Video, label: "My Videos" },
  { href: "/templates", icon: Layers, label: "Templates" },
  { href: "/settings", icon: Settings, label: "Settings" },
];

interface SidebarProps {
  plan?: string;
  videosRemaining?: number;
}

export function Sidebar({ plan = "free", videosRemaining = 10 }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    toast.success("Signed out");
    router.push("/");
    router.refresh();
  }

  return (
    <aside className="fixed left-0 top-0 h-full w-64 border-r border-white/[0.06] bg-[#080808] flex flex-col z-40">
      {/* Logo */}
      <div className="px-6 py-5 border-b border-white/[0.06]">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-violet-600 flex items-center justify-center">
            <Zap className="w-4 h-4 text-white fill-white" />
          </div>
          <span className="font-semibold text-white">ShortForge</span>
          <span className="text-violet-400 font-semibold">AI</span>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map((item) => {
          const isActive = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href));
          const Icon = item.icon;

          return (
            <Link key={item.href} href={item.href}>
              <motion.div
                whileHover={{ x: 2 }}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors group",
                  isActive
                    ? "bg-violet-500/10 text-violet-400 border border-violet-500/20"
                    : item.highlight
                    ? "bg-violet-600 text-white hover:bg-violet-500"
                    : "text-white/40 hover:text-white hover:bg-white/[0.04]"
                )}
              >
                <Icon className={cn("w-4 h-4", item.highlight && !isActive && "text-white")} />
                <span>{item.label}</span>
                {item.highlight && (
                  <Sparkles className="w-3.5 h-3.5 ml-auto opacity-70" />
                )}
              </motion.div>
            </Link>
          );
        })}
      </nav>

      {/* Plan indicator */}
      {plan === "free" && (
        <div className="mx-3 mb-3 p-3 rounded-xl border border-violet-500/20 bg-violet-500/5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-violet-400">Free plan</span>
            <Link href="/pricing" className="text-xs text-white/30 hover:text-white/60 flex items-center gap-0.5">
              Upgrade
              <ChevronRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="text-xs text-white/30 mb-2">
            {videosRemaining} generations left
          </div>
          <div className="h-1 rounded-full bg-white/5 overflow-hidden">
            <div
              className="h-full rounded-full bg-violet-500"
              style={{ width: `${(videosRemaining / 10) * 100}%` }}
            />
          </div>
        </div>
      )}

      {/* Logout */}
      <div className="px-3 pb-4 border-t border-white/[0.06] pt-3">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-white/30 hover:text-red-400 hover:bg-red-500/5 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign out</span>
        </button>
      </div>
    </aside>
  );
}
