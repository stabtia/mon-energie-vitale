"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Download, Share2, Copy, TrendingUp, Hash, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import type { VideoProject } from "@/types";

interface Step6Props {
  project: VideoProject;
}

export function CreateStep6Export({ project }: Step6Props) {
  function copyToClipboard(text: string, label: string) {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copied!`);
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      className="space-y-6"
    >
      {/* Success header */}
      <div className="text-center py-6">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", delay: 0.2 }}
          className="w-20 h-20 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mx-auto mb-4"
        >
          <span className="text-4xl">🎉</span>
        </motion.div>
        <h2 className="text-2xl font-bold text-white">Your video is ready!</h2>
        <p className="text-white/40 text-sm mt-2">
          Generated in {project.generation_time_ms ? `${Math.round(project.generation_time_ms / 1000)}s` : "~2 min"}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Video preview */}
        <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-6">
          <h3 className="text-sm font-medium text-white/60 mb-4">Preview</h3>
          <div className="aspect-[9/16] max-w-[200px] mx-auto rounded-xl overflow-hidden bg-gradient-to-b from-violet-900/30 to-black border border-white/10">
            {project.video_url ? (
              <video
                src={project.video_url}
                controls
                className="w-full h-full object-cover"
                autoPlay
                muted
                loop
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-white/20 text-sm">
                Preview unavailable
              </div>
            )}
          </div>

          {/* Viral score */}
          {project.viral_score && (
            <div className="flex items-center justify-center gap-2 mt-4">
              <TrendingUp className="w-4 h-4 text-emerald-400" />
              <span className="text-sm text-emerald-400 font-semibold">
                Viral score: {project.viral_score}/100
              </span>
            </div>
          )}
        </div>

        {/* SEO & Actions */}
        <div className="space-y-4">
          {/* Download */}
          <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4">
            <h3 className="text-sm font-medium text-white/60 mb-3">Export</h3>
            <div className="flex flex-col gap-2">
              {project.video_url && (
                <a href={project.video_url} download={`${project.title}.mp4`}>
                  <Button className="w-full" icon={<Download className="w-4 h-4" />}>
                    Download MP4 (1080p)
                  </Button>
                </a>
              )}
              <Button variant="secondary" icon={<Share2 className="w-4 h-4" />} className="w-full">
                Share link
              </Button>
            </div>
          </div>

          {/* SEO data */}
          {project.seo_data && (
            <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4 space-y-3">
              <h3 className="text-sm font-medium text-white/60">SEO Package</h3>

              <div>
                <div className="text-xs text-white/30 mb-1">Title</div>
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm text-white/70 leading-tight">{project.seo_data.title}</p>
                  <button onClick={() => copyToClipboard(project.seo_data!.title, "Title")}>
                    <Copy className="w-3.5 h-3.5 text-white/20 hover:text-white/60" />
                  </button>
                </div>
              </div>

              <div>
                <div className="text-xs text-white/30 mb-1">Description</div>
                <div className="flex items-start justify-between gap-2">
                  <p className="text-xs text-white/50 leading-relaxed line-clamp-3">
                    {project.seo_data.description}
                  </p>
                  <button onClick={() => copyToClipboard(project.seo_data!.description, "Description")}>
                    <Copy className="w-3.5 h-3.5 text-white/20 hover:text-white/60 flex-shrink-0" />
                  </button>
                </div>
              </div>

              <div>
                <div className="text-xs text-white/30 mb-2">Hashtags</div>
                <div className="flex flex-wrap gap-1.5">
                  {project.seo_data.hashtags.slice(0, 8).map((tag) => (
                    <span
                      key={tag}
                      className="text-xs px-2 py-0.5 rounded-full bg-violet-500/10 text-violet-400 border border-violet-500/20"
                    >
                      <Hash className="w-2.5 h-2.5 inline mr-0.5" />
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <button
                onClick={() =>
                  copyToClipboard(
                    `${project.seo_data!.title}\n\n${project.seo_data!.description}\n\n${project.seo_data!.hashtags.map((h) => `#${h}`).join(" ")}`,
                    "Full SEO package"
                  )
                }
                className="text-xs text-violet-400 hover:text-violet-300 flex items-center gap-1"
              >
                <Copy className="w-3 h-3" />
                Copy full SEO package
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between">
        <Link href="/dashboard">
          <Button variant="ghost">Back to dashboard</Button>
        </Link>
        <Link href="/create">
          <Button icon={<Plus className="w-4 h-4" />}>
            Create another
          </Button>
        </Link>
      </div>
    </motion.div>
  );
}
