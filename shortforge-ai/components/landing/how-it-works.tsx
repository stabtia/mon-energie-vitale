"use client";

import { motion } from "framer-motion";
import {
  Lightbulb,
  Wand2,
  Mic2,
  Download,
  ArrowRight,
} from "lucide-react";

const steps = [
  {
    step: "01",
    icon: Lightbulb,
    title: "Give your idea",
    description:
      "Type a topic, paste a URL, upload a transcript, or record a voice note. Any format works.",
    color: "violet",
  },
  {
    step: "02",
    icon: Wand2,
    title: "AI generates everything",
    description:
      "Hook, script, storyboard, voice, subtitles — fully automated pipeline in under 3 minutes.",
    color: "blue",
  },
  {
    step: "03",
    icon: Mic2,
    title: "Customize & refine",
    description:
      "Adjust the script, swap voices, change templates, pick platform format. Expert mode for full control.",
    color: "emerald",
  },
  {
    step: "04",
    icon: Download,
    title: "Export & publish",
    description:
      "Download your video with auto-generated hashtags, title, and description ready to post.",
    color: "amber",
  },
];

const colorMap = {
  violet: "text-violet-400 border-violet-500/20 bg-violet-500/10",
  blue: "text-blue-400 border-blue-500/20 bg-blue-500/10",
  emerald: "text-emerald-400 border-emerald-500/20 bg-emerald-500/10",
  amber: "text-amber-400 border-amber-500/20 bg-amber-500/10",
};

export function HowItWorks() {
  return (
    <section id="how-it-works" className="py-32 relative">
      {/* Decorative line */}
      <div className="absolute left-1/2 top-0 bottom-0 w-px bg-gradient-to-b from-transparent via-violet-500/20 to-transparent hidden lg:block" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-20"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-white/10 bg-white/[0.03] text-xs text-white/40 mb-6">
            How it works
          </div>
          <h2 className="text-4xl sm:text-5xl font-bold text-white mb-4">
            From idea to viral video
            <br />
            <span className="text-gradient">in 4 steps.</span>
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 relative">
          {steps.map((step, i) => {
            const Icon = step.icon;
            const colors = colorMap[step.color as keyof typeof colorMap];

            return (
              <motion.div
                key={step.step}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15, duration: 0.6 }}
                className="relative flex flex-col items-center text-center"
              >
                {/* Connector arrow (desktop) */}
                {i < steps.length - 1 && (
                  <div className="hidden lg:block absolute -right-4 top-8 z-10">
                    <ArrowRight className="w-5 h-5 text-white/10" />
                  </div>
                )}

                {/* Step number */}
                <div className="text-xs font-mono text-white/20 mb-4">{step.step}</div>

                {/* Icon */}
                <div
                  className={`w-16 h-16 rounded-2xl border ${colors} flex items-center justify-center mb-6`}
                >
                  <Icon className="w-7 h-7" />
                </div>

                {/* Content */}
                <h3 className="text-xl font-semibold text-white mb-3">
                  {step.title}
                </h3>
                <p className="text-sm text-white/40 leading-relaxed max-w-xs">
                  {step.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
