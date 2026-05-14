"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Play, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";
import type { CreateVideoForm, VoiceTone } from "@/types";

const voices = [
  { id: "pNInz6obpgDQGcFmaJgB", name: "Adam", gender: "Male", style: "Professional", tone: "neutral" },
  { id: "EXAVITQu4vr4xnSDxMaL", name: "Sarah", gender: "Female", style: "Energetic", tone: "energetic" },
  { id: "TX3LPaxmHKxFdv7VOQHJ", name: "Liam", gender: "Male", style: "Calm", tone: "calm" },
  { id: "XB0fDUnXU5powFXDhCwa", name: "Charlotte", gender: "Female", style: "Professional", tone: "professional" },
  { id: "nPczCjzI2devNBz1zQrb", name: "Brian", gender: "Male", style: "Inspiring", tone: "inspiring" },
  { id: "cgSgspJ2msm6clMCkdW9", name: "Jessica", gender: "Female", style: "Neutral", tone: "neutral" },
];

const tones: { id: VoiceTone; label: string; desc: string; emoji: string }[] = [
  { id: "professional", label: "Professional", desc: "Clear, authoritative", emoji: "💼" },
  { id: "energetic", label: "Energetic", desc: "Dynamic, enthusiastic", emoji: "⚡" },
  { id: "calm", label: "Calm", desc: "Measured, reassuring", emoji: "🌊" },
  { id: "inspiring", label: "Inspiring", desc: "Motivational, uplifting", emoji: "🔥" },
  { id: "neutral", label: "Neutral", desc: "Balanced, versatile", emoji: "⚖️" },
];

interface Step4Props {
  form: CreateVideoForm;
  updateForm: (u: Partial<CreateVideoForm>) => void;
  onNext: () => void;
  onBack: () => void;
}

export function CreateStep4Voice({ form, updateForm, onNext, onBack }: Step4Props) {
  const [playingVoice, setPlayingVoice] = useState<string | null>(null);

  function handlePlayPreview(voiceId: string) {
    setPlayingVoice(voiceId);
    setTimeout(() => setPlayingVoice(null), 2000);
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-6">
        <h2 className="text-lg font-semibold text-white mb-1">Voice & Tone</h2>
        <p className="text-sm text-white/40 mb-6">
          Choose an AI voice and set the emotional tone.
        </p>

        {/* Voice selection */}
        <div className="mb-8">
          <h3 className="text-sm font-medium text-white/60 mb-3">AI Voice</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {voices.map((voice) => {
              const isSelected = form.voice_id === voice.id;
              const isPlaying = playingVoice === voice.id;

              return (
                <motion.button
                  key={voice.id}
                  whileHover={{ scale: 1.01 }}
                  onClick={() => updateForm({ voice_id: voice.id })}
                  className={cn(
                    "p-3 rounded-xl border text-left transition-all relative overflow-hidden",
                    isSelected
                      ? "border-violet-500/40 bg-violet-500/10"
                      : "border-white/[0.06] bg-white/[0.02] hover:border-white/[0.12]"
                  )}
                >
                  {isSelected && (
                    <div className="absolute top-2 right-2">
                      <Check className="w-3.5 h-3.5 text-violet-400" />
                    </div>
                  )}
                  <div className="flex items-center gap-2 mb-1">
                    <div
                      className={cn(
                        "w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold",
                        voice.gender === "Male" ? "bg-blue-500/20 text-blue-400" : "bg-pink-500/20 text-pink-400"
                      )}
                    >
                      {voice.name[0]}
                    </div>
                    <div>
                      <div className={cn("text-sm font-medium", isSelected ? "text-violet-400" : "text-white/70")}>
                        {voice.name}
                      </div>
                      <div className="text-xs text-white/20">{voice.style}</div>
                    </div>
                  </div>
                  <button
                    onClick={(e) => { e.stopPropagation(); handlePlayPreview(voice.id); }}
                    className="flex items-center gap-1 text-xs text-white/20 hover:text-white/50 mt-1"
                  >
                    <Play className={cn("w-3 h-3", isPlaying && "text-violet-400")} />
                    {isPlaying ? "Playing..." : "Preview"}
                  </button>
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Tone selection */}
        <div>
          <h3 className="text-sm font-medium text-white/60 mb-3">Tone & Energy</h3>
          <div className="flex flex-wrap gap-2">
            {tones.map((tone) => (
              <button
                key={tone.id}
                onClick={() => updateForm({ voice_tone: tone.id })}
                className={cn(
                  "flex items-center gap-2 px-4 py-2.5 rounded-xl border transition-all",
                  form.voice_tone === tone.id
                    ? "border-violet-500/40 bg-violet-500/10 text-violet-400"
                    : "border-white/[0.06] bg-white/[0.02] text-white/40 hover:border-white/[0.12] hover:text-white"
                )}
              >
                <span>{tone.emoji}</span>
                <div className="text-left">
                  <div className="text-sm font-medium">{tone.label}</div>
                  <div className="text-xs opacity-60">{tone.desc}</div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex justify-between">
        <Button variant="ghost" onClick={onBack}>Back</Button>
        <Button onClick={onNext} size="lg">
          Generate Video →
        </Button>
      </div>
    </div>
  );
}
