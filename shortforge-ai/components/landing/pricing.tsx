"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Check, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";

const plans = [
  {
    name: "Free",
    price: 0,
    period: "forever",
    description: "Perfect to get started and test the platform.",
    features: [
      "10 video generations/month",
      "All platforms (TikTok, Reels, YT, LI)",
      "Basic AI voice (3 voices)",
      "Auto subtitles",
      "3 templates",
      "720p export",
    ],
    cta: "Start free",
    href: "/signup",
    highlighted: false,
  },
  {
    name: "Pro",
    price: 49,
    period: "month",
    description: "For creators and agencies who need volume and quality.",
    features: [
      "100 video generations/month",
      "All platforms + LinkedIn",
      "Premium AI voices (30+ voices)",
      "Animated subtitles (TikTok style)",
      "All 8 templates",
      "1080p export",
      "Viral score & analytics",
      "SEO auto-generation",
      "Priority generation (< 2 min)",
      "Expert mode",
    ],
    cta: "Start Pro",
    href: "/signup?plan=pro",
    highlighted: true,
  },
  {
    name: "Enterprise",
    price: 199,
    period: "month",
    description: "For teams and businesses at scale.",
    features: [
      "Unlimited generations",
      "Custom brand voice",
      "Custom templates",
      "API access",
      "White-label export",
      "Team management",
      "Priority support",
      "Custom AI fine-tuning",
    ],
    cta: "Contact sales",
    href: "mailto:sales@shortforge.ai",
    highlighted: false,
  },
];

export function Pricing() {
  return (
    <section id="pricing" className="py-32 relative">
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-violet-500/[0.03] to-transparent pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-white/10 bg-white/[0.03] text-xs text-white/40 mb-6">
            Pricing
          </div>
          <h2 className="text-4xl sm:text-5xl font-bold text-white mb-4">
            Simple, transparent pricing.
            <br />
            <span className="text-gradient">No surprises.</span>
          </h2>
          <p className="text-lg text-white/40">
            Start free. Upgrade when you need more.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {plans.map((plan, i) => (
            <motion.div
              key={plan.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1, duration: 0.5 }}
              className={cn(
                "relative rounded-2xl p-6 border",
                plan.highlighted
                  ? "border-violet-500/30 bg-violet-500/5 shadow-xl shadow-violet-500/10"
                  : "border-white/[0.06] bg-white/[0.02]"
              )}
            >
              {plan.highlighted && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <div className="flex items-center gap-1 px-3 py-1 rounded-full bg-violet-600 text-white text-xs font-medium">
                    <Zap className="w-3 h-3 fill-white" />
                    Most popular
                  </div>
                </div>
              )}

              <div className="mb-6">
                <h3 className="text-lg font-semibold text-white mb-1">{plan.name}</h3>
                <div className="flex items-baseline gap-1 mb-2">
                  <span className="text-4xl font-bold text-white">${plan.price}</span>
                  <span className="text-white/30 text-sm">/{plan.period}</span>
                </div>
                <p className="text-sm text-white/40">{plan.description}</p>
              </div>

              <ul className="space-y-3 mb-8">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-violet-400 mt-0.5 flex-shrink-0" />
                    <span className="text-sm text-white/60">{feature}</span>
                  </li>
                ))}
              </ul>

              <Link href={plan.href}>
                <Button
                  variant={plan.highlighted ? "primary" : "secondary"}
                  className="w-full"
                  size="md"
                >
                  {plan.cta}
                </Button>
              </Link>
            </motion.div>
          ))}
        </div>

        <p className="text-center text-sm text-white/20 mt-8">
          All plans include SSL, 99.9% uptime SLA, and GDPR compliance.
        </p>
      </div>
    </section>
  );
}
