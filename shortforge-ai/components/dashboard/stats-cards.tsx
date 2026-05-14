"use client";

import { motion } from "framer-motion";
import { TrendingUp, Video, Zap, Clock } from "lucide-react";
import { Card } from "@/components/ui/card";
import type { DashboardStats } from "@/types";

interface StatsCardsProps {
  stats: DashboardStats;
}

export function StatsCards({ stats }: StatsCardsProps) {
  const cards = [
    {
      label: "Total Videos",
      value: stats.total_videos,
      change: `+${stats.videos_this_month} this month`,
      icon: Video,
      color: "violet",
    },
    {
      label: "Avg. Viral Score",
      value: `${stats.avg_viral_score}/100`,
      change: "Above average",
      icon: TrendingUp,
      color: "emerald",
    },
    {
      label: "This Month",
      value: stats.videos_this_month,
      change: "Videos generated",
      icon: Zap,
      color: "amber",
    },
    {
      label: "Avg. Gen Time",
      value: `${Math.round(stats.avg_generation_time / 1000)}s`,
      change: "Per video",
      icon: Clock,
      color: "blue",
    },
  ];

  const colorMap = {
    violet: "text-violet-400 bg-violet-500/10",
    emerald: "text-emerald-400 bg-emerald-500/10",
    amber: "text-amber-400 bg-amber-500/10",
    blue: "text-blue-400 bg-blue-500/10",
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card, i) => {
        const Icon = card.icon;
        const colors = colorMap[card.color as keyof typeof colorMap];

        return (
          <motion.div
            key={card.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08, duration: 0.4 }}
          >
            <Card>
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs text-white/30 mb-1">{card.label}</p>
                  <p className="text-2xl font-bold text-white">{card.value}</p>
                  <p className="text-xs text-white/20 mt-1">{card.change}</p>
                </div>
                <div className={`w-9 h-9 rounded-xl ${colors} flex items-center justify-center`}>
                  <Icon className="w-4.5 h-4.5" />
                </div>
              </div>
            </Card>
          </motion.div>
        );
      })}
    </div>
  );
}
