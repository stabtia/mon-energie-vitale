"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";
import { toast } from "sonner";
import type { CreateVideoForm, VideoProject, GenerationStep } from "@/types";

const PIPELINE_STEPS: GenerationStep[] = [
  { id: "voice", label: "Generating AI voice", status: "pending" },
  { id: "subtitles", label: "Creating animated subtitles", status: "pending" },
  { id: "seo", label: "Generating SEO data", status: "pending" },
  { id: "assembly", label: "Assembling video", status: "pending" },
  { id: "render", label: "Final render & export", status: "pending" },
];

interface Step5Props {
  form: CreateVideoForm;
  hook: string;
  script: string;
  onComplete: (project: VideoProject) => void;
  onBack: () => void;
}

export function CreateStep5Generate({ form, hook, script, onComplete, onBack }: Step5Props) {
  const [steps, setSteps] = useState<GenerationStep[]>(PIPELINE_STEPS);
  const [started, setStarted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [projectId, setProjectId] = useState<string | null>(null);

  function updateStep(id: string, update: Partial<GenerationStep>) {
    setSteps((prev) => prev.map((s) => (s.id === id ? { ...s, ...update } : s)));
  }

  async function startGeneration() {
    setStarted(true);
    setError(null);

    try {
      // 1. Create project
      const createRes = await fetch("/api/video/render", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, hook, script }),
      });

      if (!createRes.ok) throw new Error("Failed to start generation");
      const { project_id } = await createRes.json();
      setProjectId(project_id);

      // 2. Poll for status
      await pollStatus(project_id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Generation failed");
      setStarted(false);
    }
  }

  async function pollStatus(id: string) {
    const maxAttempts = 60;
    let attempt = 0;

    while (attempt < maxAttempts) {
      await new Promise((r) => setTimeout(r, 3000));
      attempt++;

      try {
        const res = await fetch(`/api/video/status?id=${id}`);
        if (!res.ok) continue;
        const data = await res.json();

        // Update step statuses based on project status
        const { status, pipeline_step } = data;

        if (pipeline_step === "voice") updateStep("voice", { status: "active", progress: data.progress });
        if (pipeline_step === "subtitles") {
          updateStep("voice", { status: "completed" });
          updateStep("subtitles", { status: "active", progress: data.progress });
        }
        if (pipeline_step === "seo") {
          updateStep("subtitles", { status: "completed" });
          updateStep("seo", { status: "active" });
        }
        if (pipeline_step === "assembly") {
          updateStep("seo", { status: "completed" });
          updateStep("assembly", { status: "active", progress: data.progress });
        }
        if (pipeline_step === "render") {
          updateStep("assembly", { status: "completed" });
          updateStep("render", { status: "active", progress: data.progress });
        }

        if (status === "completed") {
          setSteps((prev) => prev.map((s) => ({ ...s, status: "completed" })));
          setTimeout(() => onComplete(data.project), 800);
          return;
        }

        if (status === "failed") {
          setError(data.error || "Generation failed");
          setStarted(false);
          return;
        }
      } catch {
        // Continue polling on network error
      }
    }

    setError("Generation timed out. Please try again.");
    setStarted(false);
  }

  const completedCount = steps.filter((s) => s.status === "completed").length;
  const overallProgress = (completedCount / steps.length) * 100;

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-8">
        {!started ? (
          <div className="text-center py-4">
            <div className="w-20 h-20 rounded-2xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center mx-auto mb-6">
              <span className="text-4xl">🎬</span>
            </div>
            <h2 className="text-2xl font-bold text-white mb-3">Ready to generate</h2>
            <p className="text-white/40 text-sm mb-8 max-w-sm mx-auto">
              ShortForge will now create your video: voice, subtitles, assembly, and final render. This takes ~2 minutes.
            </p>

            {/* Summary */}
            <div className="flex flex-wrap justify-center gap-3 mb-8">
              {[
                { label: "Platform", value: form.platform.toUpperCase() },
                { label: "Duration", value: `${form.duration}s` },
                { label: "Style", value: form.style },
                { label: "Voice", value: form.voice_tone },
              ].map((item) => (
                <div key={item.label} className="px-4 py-2 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                  <div className="text-xs text-white/30">{item.label}</div>
                  <div className="text-sm text-white font-medium capitalize">{item.value}</div>
                </div>
              ))}
            </div>

            {error && (
              <div className="flex items-center gap-2 text-red-400 text-sm justify-center mb-6">
                <AlertCircle className="w-4 h-4" />
                {error}
              </div>
            )}
          </div>
        ) : (
          <div>
            <div className="text-center mb-8">
              <h2 className="text-xl font-bold text-white mb-2">Generating your video...</h2>
              <p className="text-white/40 text-sm">Sit tight, magic is happening ✨</p>
            </div>

            {/* Overall progress */}
            <div className="mb-8">
              <div className="flex justify-between text-xs text-white/30 mb-2">
                <span>Overall progress</span>
                <span>{Math.round(overallProgress)}%</span>
              </div>
              <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-gradient-to-r from-violet-600 to-violet-400 rounded-full"
                  animate={{ width: `${overallProgress}%` }}
                  transition={{ duration: 0.5 }}
                />
              </div>
            </div>

            {/* Steps */}
            <div className="space-y-3">
              {steps.map((step, i) => (
                <motion.div
                  key={step.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className={cn(
                    "flex items-center gap-4 p-4 rounded-xl border transition-all",
                    step.status === "active" ? "border-violet-500/20 bg-violet-500/5" :
                    step.status === "completed" ? "border-emerald-500/20 bg-emerald-500/5" :
                    "border-white/[0.04] bg-transparent"
                  )}
                >
                  <div className={cn(
                    "w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0",
                    step.status === "completed" ? "bg-emerald-500/20" :
                    step.status === "active" ? "bg-violet-500/20" :
                    "bg-white/5"
                  )}>
                    {step.status === "completed" ? (
                      <Check className="w-4 h-4 text-emerald-400" />
                    ) : step.status === "active" ? (
                      <div className="w-3 h-3 border-2 border-violet-400 border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <div className="w-2 h-2 rounded-full bg-white/10" />
                    )}
                  </div>
                  <div className="flex-1">
                    <div className={cn(
                      "text-sm font-medium",
                      step.status === "completed" ? "text-emerald-400" :
                      step.status === "active" ? "text-violet-400" :
                      "text-white/20"
                    )}>
                      {step.label}
                    </div>
                    {step.status === "active" && step.progress !== undefined && (
                      <div className="mt-1.5 h-1 bg-white/5 rounded-full overflow-hidden">
                        <motion.div
                          className="h-full bg-violet-500 rounded-full"
                          animate={{ width: `${step.progress}%` }}
                        />
                      </div>
                    )}
                  </div>
                  {step.status === "completed" && (
                    <span className="text-xs text-emerald-400/60">Done</span>
                  )}
                </motion.div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="flex justify-between">
        {!started && <Button variant="ghost" onClick={onBack}>Back</Button>}
        {!started && (
          <Button onClick={startGeneration} size="xl" className="ml-auto">
            🚀 Generate Video
          </Button>
        )}
      </div>
    </div>
  );
}
