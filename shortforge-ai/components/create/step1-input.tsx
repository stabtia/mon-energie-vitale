"use client";

import { motion } from "framer-motion";
import { Lightbulb, FileText, Link2, Mic, AlignLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";
import { cn } from "@/lib/utils/cn";
import type { CreateVideoForm, InputType } from "@/types";

const inputTypes = [
  { id: "topic" as InputType, icon: Lightbulb, label: "Topic", placeholder: "e.g. How I scaled my agency from $0 to $100K using AI" },
  { id: "text" as InputType, icon: AlignLeft, label: "Text / Article", placeholder: "Paste any text, article or blog post..." },
  { id: "transcript" as InputType, icon: FileText, label: "Transcript", placeholder: "Paste a podcast transcript or interview..." },
  { id: "url" as InputType, icon: Link2, label: "URL", placeholder: "https://..." },
  { id: "prompt" as InputType, icon: Mic, label: "Prompt / Idea", placeholder: "Describe your video idea freely..." },
];

interface Step1Props {
  form: CreateVideoForm;
  updateForm: (updates: Partial<CreateVideoForm>) => void;
  onNext: () => void;
}

export function CreateStep1Input({ form, updateForm, onNext }: Step1Props) {
  const selectedType = inputTypes.find((t) => t.id === form.input_type)!;
  const canContinue = form.input_content.trim().length > 10;

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-6">
        <h2 className="text-lg font-semibold text-white mb-1">What&apos;s your video about?</h2>
        <p className="text-sm text-white/40 mb-6">
          Give ShortForge an idea, text, or link — we&apos;ll handle the rest.
        </p>

        {/* Input type selector */}
        <div className="flex flex-wrap gap-2 mb-6">
          {inputTypes.map((type) => {
            const Icon = type.icon;
            const isActive = form.input_type === type.id;
            return (
              <button
                key={type.id}
                onClick={() => updateForm({ input_type: type.id, input_content: "" })}
                className={cn(
                  "flex items-center gap-2 px-3 py-2 rounded-xl text-sm transition-all",
                  isActive
                    ? "bg-violet-600 text-white"
                    : "bg-white/5 text-white/40 hover:bg-white/10 hover:text-white border border-white/[0.06]"
                )}
              >
                <Icon className="w-3.5 h-3.5" />
                {type.label}
              </button>
            );
          })}
        </div>

        {/* Content input */}
        <Textarea
          placeholder={selectedType.placeholder}
          value={form.input_content}
          onChange={(e) => updateForm({ input_content: e.target.value })}
          rows={6}
          className="text-base"
        />

        <div className="flex items-center justify-between mt-2">
          <span className="text-xs text-white/20">
            {form.input_content.length} characters
          </span>
          {form.input_type !== "url" && (
            <span className="text-xs text-white/20">
              Min. 10 characters required
            </span>
          )}
        </div>
      </div>

      {/* Example prompts */}
      <div>
        <p className="text-xs text-white/20 uppercase tracking-widest mb-3">Example topics</p>
        <div className="flex flex-wrap gap-2">
          {[
            "How AI is replacing copywriters in 2025",
            "My morning routine as a 7-figure CEO",
            "3 logistics mistakes that cost me $50K",
            "The truth about passive income",
          ].map((example) => (
            <button
              key={example}
              onClick={() => updateForm({ input_content: example, input_type: "topic" })}
              className="text-xs px-3 py-1.5 rounded-full border border-white/[0.06] text-white/30 hover:text-violet-400 hover:border-violet-500/30 transition-all"
            >
              {example}
            </button>
          ))}
        </div>
      </div>

      <div className="flex justify-end">
        <Button onClick={onNext} disabled={!canContinue} size="lg">
          Continue
        </Button>
      </div>
    </div>
  );
}
