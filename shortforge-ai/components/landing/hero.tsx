"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Play,
  Sparkles,
  TrendingUp,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const stats = [
  { label: "Videos generated", value: "2.4M+" },
  { label: "Avg. viral score", value: "87/100" },
  { label: "Generation time", value: "< 3 min" },
  { label: "Creators trust us", value: "18,000+" },
];

const floatingCards = [
  {
    id: 1,
    label: "Hook generated",
    content: "\"I made $50K in 30 days doing THIS...\"",
    score: 94,
    platform: "TikTok",
    top: "10%",
    left: "-5%",
    delay: 0,
  },
  {
    id: 2,
    label: "Script ready",
    content: "60-sec business story",
    score: 89,
    platform: "LinkedIn",
    top: "55%",
    right: "-5%",
    delay: 0.5,
  },
  {
    id: 3,
    label: "Voice rendered",
    content: "ElevenLabs · Professional",
    score: 98,
    platform: "Reels",
    top: "80%",
    left: "-5%",
    delay: 1,
  },
];

export function Hero() {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16">
      {/* Background effects */}
      <div className="absolute inset-0 bg-mesh pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full bg-violet-600/5 blur-3xl pointer-events-none" />
      <div className="absolute top-1/4 left-1/4 w-[400px] h-[400px] rounded-full bg-violet-900/10 blur-3xl pointer-events-none" />

      {/* Grid lines */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.03]"
        style={{
          backgroundImage: `linear-gradient(rgba(139,92,246,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(139,92,246,0.5) 1px, transparent 1px)`,
          backgroundSize: "80px 80px",
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center">
        {/* Announce badge */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="flex justify-center mb-8"
        >
          <div className="flex items-center gap-2 px-4 py-2 rounded-full border border-violet-500/20 bg-violet-500/5 text-sm text-violet-400">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Powered by GPT-4o + Claude + ElevenLabs</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </div>
        </motion.div>

        {/* Headline */}
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-bold tracking-tight leading-none mb-6"
        >
          <span className="text-white">Create viral</span>
          <br />
          <span className="text-gradient">short videos</span>
          <br />
          <span className="text-white">with AI</span>
        </motion.h1>

        {/* Sub */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.25 }}
          className="text-lg sm:text-xl text-white/40 max-w-2xl mx-auto mb-10 leading-relaxed"
        >
          From a simple idea to a fully produced TikTok, Reels, or YouTube
          Short in under 3 minutes. Hook, script, voice, subtitles, edit —
          all automated.
        </motion.p>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.35 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16"
        >
          <Link href="/signup">
            <Button size="xl" className="group">
              <Zap className="w-5 h-5 fill-white" />
              Start generating free
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Button>
          </Link>
          <button className="flex items-center gap-2 text-white/50 hover:text-white transition-colors">
            <div className="w-10 h-10 rounded-full border border-white/10 flex items-center justify-center hover:border-violet-500/40 transition-colors">
              <Play className="w-4 h-4 fill-white ml-0.5" />
            </div>
            <span className="text-sm">Watch demo</span>
          </button>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.45 }}
          className="flex flex-wrap items-center justify-center gap-8 md:gap-16 mb-20"
        >
          {stats.map((stat) => (
            <div key={stat.label} className="text-center">
              <div className="text-2xl font-bold text-white">{stat.value}</div>
              <div className="text-xs text-white/30 mt-1">{stat.label}</div>
            </div>
          ))}
        </motion.div>

        {/* Demo preview card */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.5 }}
          className="relative max-w-4xl mx-auto"
        >
          {/* Floating metric cards */}
          {floatingCards.map((card) => (
            <motion.div
              key={card.id}
              className="absolute z-20 glass rounded-xl px-4 py-3 text-left shadow-xl hidden lg:block"
              style={{
                top: card.top,
                left: card.left,
                right: card.right,
                minWidth: 220,
              }}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.8 + card.delay, duration: 0.5 }}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs text-white/40">{card.label}</span>
                <Badge variant="violet" size="sm">{card.platform}</Badge>
              </div>
              <p className="text-sm text-white font-medium">{card.content}</p>
              <div className="flex items-center gap-2 mt-2">
                <TrendingUp className="w-3 h-3 text-emerald-400" />
                <span className="text-xs text-emerald-400">Score {card.score}/100</span>
              </div>
            </motion.div>
          ))}

          {/* Main dashboard preview */}
          <div className="relative rounded-2xl border border-white/[0.08] bg-[#0d0d0d] overflow-hidden shadow-2xl shadow-black">
            {/* Window bar */}
            <div className="flex items-center gap-2 px-4 py-3 border-b border-white/[0.06]">
              <div className="w-3 h-3 rounded-full bg-red-500/60" />
              <div className="w-3 h-3 rounded-full bg-yellow-500/60" />
              <div className="w-3 h-3 rounded-full bg-emerald-500/60" />
              <div className="flex-1 mx-4">
                <div className="h-5 bg-white/[0.04] rounded-md w-64 mx-auto flex items-center justify-center">
                  <span className="text-xs text-white/20">app.shortforge.ai/create</span>
                </div>
              </div>
            </div>

            {/* Dashboard content */}
            <div className="p-6 grid grid-cols-3 gap-4 min-h-[320px]">
              {/* Input panel */}
              <div className="col-span-1 space-y-3">
                <div className="text-xs text-white/30 uppercase tracking-widest">Input</div>
                <div className="rounded-lg bg-white/[0.03] border border-white/[0.06] p-3">
                  <div className="text-xs text-violet-400 mb-2">Topic</div>
                  <div className="text-sm text-white/70 leading-relaxed">
                    "How I scaled my agency from $0 to $100K/month using AI automation"
                  </div>
                </div>
                <div className="flex gap-2">
                  <div className="px-2 py-1 rounded-md bg-violet-500/10 border border-violet-500/20 text-xs text-violet-400">TikTok</div>
                  <div className="px-2 py-1 rounded-md bg-white/5 border border-white/10 text-xs text-white/40">60 sec</div>
                  <div className="px-2 py-1 rounded-md bg-white/5 border border-white/10 text-xs text-white/40">Business</div>
                </div>
              </div>

              {/* Generation pipeline */}
              <div className="col-span-1 space-y-2">
                <div className="text-xs text-white/30 uppercase tracking-widest">Pipeline</div>
                {[
                  { label: "Hook", status: "done", value: "94%" },
                  { label: "Script", status: "done", value: "100%" },
                  { label: "Voice", status: "active", value: "67%" },
                  { label: "Subtitles", status: "pending", value: "0%" },
                  { label: "Render", status: "pending", value: "0%" },
                ].map((step) => (
                  <div key={step.label} className="flex items-center gap-3">
                    <div
                      className={`w-2 h-2 rounded-full ${
                        step.status === "done"
                          ? "bg-emerald-400"
                          : step.status === "active"
                          ? "bg-violet-400 animate-pulse"
                          : "bg-white/10"
                      }`}
                    />
                    <div className="flex-1 text-xs text-white/60">{step.label}</div>
                    <div
                      className={`text-xs ${
                        step.status === "done"
                          ? "text-emerald-400"
                          : step.status === "active"
                          ? "text-violet-400"
                          : "text-white/20"
                      }`}
                    >
                      {step.value}
                    </div>
                  </div>
                ))}
              </div>

              {/* Video preview */}
              <div className="col-span-1 flex flex-col items-center justify-center">
                <div className="w-24 aspect-[9/16] rounded-xl border border-white/10 bg-gradient-to-b from-violet-900/30 to-black overflow-hidden relative">
                  <div className="absolute inset-0 flex flex-col items-center justify-end p-2">
                    <div className="w-full space-y-1">
                      <div className="h-1.5 bg-white/40 rounded-full" />
                      <div className="h-1.5 bg-white/25 rounded-full w-3/4" />
                      <div className="h-1.5 bg-white/20 rounded-full w-1/2" />
                    </div>
                  </div>
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
                    <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
                      <Play className="w-3.5 h-3.5 fill-white text-white ml-0.5" />
                    </div>
                  </div>
                </div>
                <div className="mt-2 text-xs text-white/30">Preview</div>
              </div>
            </div>
          </div>

          {/* Glow */}
          <div className="absolute -inset-4 bg-violet-500/5 rounded-3xl blur-2xl -z-10" />
        </motion.div>
      </div>
    </section>
  );
}
