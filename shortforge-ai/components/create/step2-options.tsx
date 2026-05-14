"use client";

import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";
import type { CreateVideoForm, Platform, VideoDuration, VideoStyle } from "@/types";

const platforms: { id: Platform; label: string; emoji: string; desc: string }[] = [
  { id: "tiktok", label: "TikTok", emoji: "🎵", desc: "9:16 · Viral format" },
  { id: "instagram", label: "Reels", emoji: "📷", desc: "9:16 · Square available" },
  { id: "youtube", label: "YT Shorts", emoji: "▶️", desc: "9:16 · 60s max" },
  { id: "linkedin", label: "LinkedIn", emoji: "💼", desc: "16:9 or 1:1 · Pro content" },
];

const durations: { value: VideoDuration; label: string; desc: string }[] = [
  { value: 15, label: "15 sec", desc: "Hook only" },
  { value: 30, label: "30 sec", desc: "Ideal for Reels" },
  { value: 60, label: "60 sec", desc: "Full story" },
];

const styles: { id: VideoStyle; label: string; emoji: string }[] = [
  { id: "business", label: "Business", emoji: "📈" },
  { id: "storytelling", label: "Storytelling", emoji: "📖" },
  { id: "motivation", label: "Motivation", emoji: "💪" },
  { id: "educational", label: "Educational", emoji: "🎓" },
  { id: "corporate", label: "Corporate", emoji: "🏢" },
  { id: "luxury", label: "Luxury", emoji: "✨" },
  { id: "ai", label: "AI / Tech", emoji: "🤖" },
  { id: "wellness", label: "Wellness", emoji: "🧘" },
];

interface Step2Props {
  form: CreateVideoForm;
  updateForm: (updates: Partial<CreateVideoForm>) => void;
  onNext: () => void;
  onBack: () => void;
}

function OptionGrid<T extends string>({
  options,
  selected,
  onSelect,
  renderOption,
}: {
  options: { id: T; label: string; [key: string]: unknown }[];
  selected: T;
  onSelect: (v: T) => void;
  renderOption: (o: { id: T; label: string; [key: string]: unknown }) => React.ReactNode;
}) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
      {options.map((opt) => (
        <button
          key={opt.id}
          onClick={() => onSelect(opt.id)}
          className={cn(
            "p-3 rounded-xl border text-left transition-all",
            selected === opt.id
              ? "border-violet-500/40 bg-violet-500/10 text-violet-400"
              : "border-white/[0.06] bg-white/[0.02] text-white/50 hover:border-white/[0.12] hover:text-white"
          )}
        >
          {renderOption(opt)}
        </button>
      ))}
    </div>
  );
}

export function CreateStep2Options({ form, updateForm, onNext, onBack }: Step2Props) {
  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-6 space-y-8">
        {/* Platform */}
        <div>
          <h3 className="text-sm font-medium text-white/70 mb-3">Platform</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {platforms.map((p) => (
              <button
                key={p.id}
                onClick={() => updateForm({ platform: p.id })}
                className={cn(
                  "p-3 rounded-xl border text-left transition-all",
                  form.platform === p.id
                    ? "border-violet-500/40 bg-violet-500/10"
                    : "border-white/[0.06] bg-white/[0.02] hover:border-white/[0.12]"
                )}
              >
                <div className="text-lg mb-1">{p.emoji}</div>
                <div className={cn("text-sm font-medium", form.platform === p.id ? "text-violet-400" : "text-white/70")}>{p.label}</div>
                <div className="text-xs text-white/20">{p.desc}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Duration */}
        <div>
          <h3 className="text-sm font-medium text-white/70 mb-3">Duration</h3>
          <div className="flex gap-2">
            {durations.map((d) => (
              <button
                key={d.value}
                onClick={() => updateForm({ duration: d.value })}
                className={cn(
                  "flex-1 p-3 rounded-xl border text-center transition-all",
                  form.duration === d.value
                    ? "border-violet-500/40 bg-violet-500/10"
                    : "border-white/[0.06] bg-white/[0.02] hover:border-white/[0.12]"
                )}
              >
                <div className={cn("text-base font-bold", form.duration === d.value ? "text-violet-400" : "text-white/70")}>{d.label}</div>
                <div className="text-xs text-white/20 mt-0.5">{d.desc}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Style */}
        <div>
          <h3 className="text-sm font-medium text-white/70 mb-3">Style / Template</h3>
          <div className="grid grid-cols-4 gap-2">
            {styles.map((s) => (
              <button
                key={s.id}
                onClick={() => updateForm({ style: s.id })}
                className={cn(
                  "p-3 rounded-xl border text-center transition-all",
                  form.style === s.id
                    ? "border-violet-500/40 bg-violet-500/10"
                    : "border-white/[0.06] bg-white/[0.02] hover:border-white/[0.12]"
                )}
              >
                <div className="text-lg mb-1">{s.emoji}</div>
                <div className={cn("text-xs font-medium", form.style === s.id ? "text-violet-400" : "text-white/50")}>{s.label}</div>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex justify-between">
        <Button variant="ghost" onClick={onBack}>Back</Button>
        <Button onClick={onNext} size="lg">Continue to Hook →</Button>
      </div>
    </div>
  );
}
