"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CreateStep1Input } from "@/components/create/step1-input";
import { CreateStep2Options } from "@/components/create/step2-options";
import { CreateStep3Hook } from "@/components/create/step3-hook";
import { CreateStep4Voice } from "@/components/create/step4-voice";
import { CreateStep5Generate } from "@/components/create/step5-generate";
import { CreateStep6Export } from "@/components/create/step6-export";
import { cn } from "@/lib/utils/cn";
import type { CreateVideoForm, VideoProject } from "@/types";

const STEPS = [
  { id: 1, label: "Input" },
  { id: 2, label: "Options" },
  { id: 3, label: "Hook & Script" },
  { id: 4, label: "Voice" },
  { id: 5, label: "Generate" },
  { id: 6, label: "Export" },
];

const defaultForm: CreateVideoForm = {
  input_type: "topic",
  input_content: "",
  platform: "tiktok",
  duration: 30,
  style: "business",
  voice_tone: "professional",
};

export default function CreatePage() {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState<CreateVideoForm>(defaultForm);
  const [project, setProject] = useState<VideoProject | null>(null);
  const [hook, setHook] = useState<string>("");
  const [script, setScript] = useState<string>("");

  function updateForm(updates: Partial<CreateVideoForm>) {
    setForm((prev) => ({ ...prev, ...updates }));
  }

  function goNext() { setStep((s) => Math.min(s + 1, 6)); }
  function goBack() { setStep((s) => Math.max(s - 1, 1)); }

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">Create Video</h1>
        <p className="text-white/40 text-sm mt-1">
          AI-powered short video production in minutes.
        </p>
      </div>

      {/* Step indicator */}
      <div className="flex items-center gap-0">
        {STEPS.map((s, i) => (
          <div key={s.id} className="flex items-center flex-1">
            <button
              onClick={() => step > s.id && setStep(s.id)}
              className={cn(
                "flex flex-col items-center gap-1 group",
                step > s.id && "cursor-pointer"
              )}
            >
              <div
                className={cn(
                  "w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold transition-all",
                  s.id === step
                    ? "bg-violet-600 text-white shadow-lg shadow-violet-500/30"
                    : s.id < step
                    ? "bg-violet-500/20 text-violet-400"
                    : "bg-white/5 text-white/20"
                )}
              >
                {s.id}
              </div>
              <span
                className={cn(
                  "text-xs hidden sm:block",
                  s.id === step ? "text-violet-400" : s.id < step ? "text-white/30" : "text-white/15"
                )}
              >
                {s.label}
              </span>
            </button>
            {i < STEPS.length - 1 && (
              <div
                className={cn(
                  "flex-1 h-px mx-2 transition-colors",
                  s.id < step ? "bg-violet-500/30" : "bg-white/[0.05]"
                )}
              />
            )}
          </div>
        ))}
      </div>

      {/* Step content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
        >
          {step === 1 && (
            <CreateStep1Input form={form} updateForm={updateForm} onNext={goNext} />
          )}
          {step === 2 && (
            <CreateStep2Options form={form} updateForm={updateForm} onNext={goNext} onBack={goBack} />
          )}
          {step === 3 && (
            <CreateStep3Hook
              form={form}
              hook={hook}
              script={script}
              setHook={setHook}
              setScript={setScript}
              onNext={goNext}
              onBack={goBack}
            />
          )}
          {step === 4 && (
            <CreateStep4Voice form={form} updateForm={updateForm} onNext={goNext} onBack={goBack} />
          )}
          {step === 5 && (
            <CreateStep5Generate
              form={form}
              hook={hook}
              script={script}
              onComplete={(p) => { setProject(p); goNext(); }}
              onBack={goBack}
            />
          )}
          {step === 6 && project && (
            <CreateStep6Export project={project} />
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
