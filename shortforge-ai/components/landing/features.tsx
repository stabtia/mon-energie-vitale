"use client";

import { motion } from "framer-motion";
import {
  Wand2,
  Mic2,
  Captions,
  Film,
  Search,
  BarChart3,
  Palette,
  Layers,
} from "lucide-react";
import { Card } from "@/components/ui/card";

const features = [
  {
    icon: Wand2,
    title: "Viral Hook Engine",
    description:
      "AI generates 10+ hook variations optimized for each platform. TikTok, Instagram, LinkedIn — each with proven viral formulas.",
    color: "violet",
    badge: "Core",
  },
  {
    icon: Film,
    title: "Auto Script & Storyboard",
    description:
      "From idea to full script in seconds. 15s, 30s, or 60s formats. Storytelling, educational, business — all styles covered.",
    color: "blue",
    badge: "Core",
  },
  {
    icon: Mic2,
    title: "AI Voice Premium",
    description:
      "ElevenLabs voices with tone, energy, and emotion control. Natural speech synthesis that matches your brand.",
    color: "emerald",
    badge: "Pro",
  },
  {
    icon: Captions,
    title: "Animated Subtitles",
    description:
      "Word-by-word TikTok-style captions with modern effects. Auto-synced to audio for perfect timing.",
    color: "amber",
    badge: "Core",
  },
  {
    icon: Palette,
    title: "Smart Templates",
    description:
      "8 premium templates: Business, Luxury, Wellness, AI, Corporate, Motivation, Logistics, Storytelling.",
    color: "pink",
    badge: "Core",
  },
  {
    icon: Search,
    title: "SEO Auto-Generation",
    description:
      "Hashtags, titles, descriptions, and CTAs generated automatically. Maximize reach on every platform.",
    color: "violet",
    badge: "Pro",
  },
  {
    icon: BarChart3,
    title: "Viral Score & Analytics",
    description:
      "AI-powered viral potential scoring. Dashboard with generation history, performance metrics, and optimization tips.",
    color: "blue",
    badge: "Pro",
  },
  {
    icon: Layers,
    title: "Expert Mode",
    description:
      "Full timeline editor. Edit scenes, swap voices, customize animations. Full creative control when you need it.",
    color: "emerald",
    badge: "Enterprise",
  },
];

const colorMap = {
  violet: {
    icon: "text-violet-400",
    bg: "bg-violet-500/10",
    border: "border-violet-500/20",
    badge: "bg-violet-500/10 text-violet-400",
  },
  blue: {
    icon: "text-blue-400",
    bg: "bg-blue-500/10",
    border: "border-blue-500/20",
    badge: "bg-blue-500/10 text-blue-400",
  },
  emerald: {
    icon: "text-emerald-400",
    bg: "bg-emerald-500/10",
    border: "border-emerald-500/20",
    badge: "bg-emerald-500/10 text-emerald-400",
  },
  amber: {
    icon: "text-amber-400",
    bg: "bg-amber-500/10",
    border: "border-amber-500/20",
    badge: "bg-amber-500/10 text-amber-400",
  },
  pink: {
    icon: "text-pink-400",
    bg: "bg-pink-500/10",
    border: "border-pink-500/20",
    badge: "bg-pink-500/10 text-pink-400",
  },
};

export function Features() {
  return (
    <section id="features" className="py-32 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-20"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-white/10 bg-white/[0.03] text-xs text-white/40 mb-6">
            Everything you need
          </div>
          <h2 className="text-4xl sm:text-5xl font-bold text-white mb-4">
            The full video production
            <br />
            <span className="text-gradient">stack, automated.</span>
          </h2>
          <p className="text-lg text-white/40 max-w-2xl mx-auto">
            No editing skills required. No expensive software. Just type your
            idea and let ShortForge handle the rest.
          </p>
        </motion.div>

        {/* Feature grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {features.map((feature, i) => {
            const colors = colorMap[feature.color as keyof typeof colorMap];
            const Icon = feature.icon;

            return (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.07 }}
              >
                <Card hover glow className="h-full group">
                  <div className="flex items-start justify-between mb-4">
                    <div
                      className={`w-10 h-10 rounded-xl ${colors.bg} border ${colors.border} flex items-center justify-center`}
                    >
                      <Icon className={`w-5 h-5 ${colors.icon}`} />
                    </div>
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full ${colors.badge}`}
                    >
                      {feature.badge}
                    </span>
                  </div>
                  <h3 className="text-base font-semibold text-white mb-2 group-hover:text-violet-300 transition-colors">
                    {feature.title}
                  </h3>
                  <p className="text-sm text-white/40 leading-relaxed">
                    {feature.description}
                  </p>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
