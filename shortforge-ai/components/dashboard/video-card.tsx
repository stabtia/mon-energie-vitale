"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Play, Download, MoreHorizontal, TrendingUp, Clock, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils/cn";
import { formatDistanceToNow } from "date-fns";
import { useState } from "react";
import { AnimatePresence } from "framer-motion";
import type { VideoProject } from "@/types";

interface VideoCardProps {
  video: VideoProject;
  onDelete?: (id: string) => void;
}

const statusConfig = {
  draft: { label: "Draft", variant: "default" as const },
  processing: { label: "Processing", variant: "yellow" as const },
  generating_script: { label: "Scripting", variant: "blue" as const },
  generating_voice: { label: "Voice", variant: "blue" as const },
  generating_subtitles: { label: "Subtitles", variant: "blue" as const },
  rendering: { label: "Rendering", variant: "violet" as const },
  completed: { label: "Ready", variant: "green" as const },
  failed: { label: "Failed", variant: "red" as const },
};

const platformColors: Record<string, string> = {
  tiktok: "bg-[#69C9D0]/10 text-[#69C9D0]",
  instagram: "bg-pink-500/10 text-pink-400",
  youtube: "bg-red-500/10 text-red-400",
  linkedin: "bg-blue-500/10 text-blue-400",
};

export function VideoCard({ video, onDelete }: VideoCardProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const status = statusConfig[video.status];
  const isProcessing = !["draft", "completed", "failed"].includes(video.status);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.97 }}
      whileHover={{ y: -2 }}
      className="relative group rounded-2xl border border-white/[0.06] bg-white/[0.02] overflow-hidden"
    >
      {/* Thumbnail / Preview */}
      <div className="aspect-video bg-gradient-to-br from-violet-900/20 to-black relative overflow-hidden">
        {video.thumbnail_url ? (
          <img src={video.thumbnail_url} alt={video.title} className="w-full h-full object-cover" />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center">
              <Play className="w-5 h-5 text-white/30 fill-white/10 ml-0.5" />
            </div>
          </div>
        )}

        {/* Processing overlay */}
        {isProcessing && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/60">
            <div className="text-center">
              <div className="w-8 h-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
              <p className="text-xs text-white/60">{status.label}...</p>
            </div>
          </div>
        )}

        {/* Duration badge */}
        <div className="absolute top-2 right-2">
          <span className="text-xs px-1.5 py-0.5 rounded bg-black/60 text-white/60">
            {video.duration}s
          </span>
        </div>

        {/* Platform badge */}
        <div className="absolute top-2 left-2">
          <span className={cn("text-xs px-1.5 py-0.5 rounded capitalize", platformColors[video.platform])}>
            {video.platform}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        <div className="flex items-start justify-between mb-2">
          <h3 className="text-sm font-medium text-white line-clamp-1 flex-1 mr-2">
            {video.title}
          </h3>
          <div className="relative">
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="p-1 rounded-lg hover:bg-white/5 text-white/20 hover:text-white/60 transition-colors opacity-0 group-hover:opacity-100"
            >
              <MoreHorizontal className="w-4 h-4" />
            </button>

            <AnimatePresence>
              {menuOpen && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: -5 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: -5 }}
                  className="absolute right-0 top-8 z-20 rounded-xl border border-white/10 bg-[#111] shadow-xl min-w-[140px] overflow-hidden"
                >
                  {video.status === "completed" && (
                    <a
                      href={video.video_url ?? "#"}
                      download
                      className="flex items-center gap-2 px-4 py-2.5 text-sm text-white/60 hover:bg-white/5 hover:text-white"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Download
                    </a>
                  )}
                  {onDelete && (
                    <button
                      onClick={() => { onDelete(video.id); setMenuOpen(false); }}
                      className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-red-400 hover:bg-red-500/10"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Delete
                    </button>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Badge variant={status.variant} size="sm">{status.label}</Badge>

          {video.viral_score && (
            <div className="flex items-center gap-1 text-xs text-emerald-400">
              <TrendingUp className="w-3 h-3" />
              <span>{video.viral_score}/100</span>
            </div>
          )}

          <div className="flex items-center gap-1 text-xs text-white/20 ml-auto">
            <Clock className="w-3 h-3" />
            <span>{formatDistanceToNow(new Date(video.created_at), { addSuffix: true })}</span>
          </div>
        </div>
      </div>

      {/* Link overlay */}
      {video.status === "completed" && (
        <Link href={`/videos/${video.id}`} className="absolute inset-0 z-10" />
      )}
    </motion.div>
  );
}
