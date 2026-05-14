"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Wand2, RefreshCw, Check, Edit3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";
import { cn } from "@/lib/utils/cn";
import { toast } from "sonner";
import type { CreateVideoForm } from "@/types";

interface Step3Props {
  form: CreateVideoForm;
  hook: string;
  script: string;
  setHook: (h: string) => void;
  setScript: (s: string) => void;
  onNext: () => void;
  onBack: () => void;
}

export function CreateStep3Hook({ form, hook, script, setHook, setScript, onNext, onBack }: Step3Props) {
  const [hooks, setHooks] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [editingScript, setEditingScript] = useState(false);
  const [localScript, setLocalScript] = useState(script);

  async function generateHooks() {
    setLoading(true);
    try {
      const res = await fetch("/api/ai/generate-hook", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          input_content: form.input_content,
          input_type: form.input_type,
          platform: form.platform,
          style: form.style,
          duration: form.duration,
        }),
      });

      if (!res.ok) throw new Error("Generation failed");
      const data = await res.json();
      setHooks(data.hooks);
      setHook(data.selected_hook);
    } catch {
      toast.error("Failed to generate hooks. Please try again.");
    }
    setLoading(false);
  }

  async function generateScript(selectedHook: string) {
    try {
      const res = await fetch("/api/ai/generate-script", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          hook: selectedHook,
          input_content: form.input_content,
          platform: form.platform,
          style: form.style,
          duration: form.duration,
        }),
      });

      if (!res.ok) throw new Error("Script generation failed");
      const data = await res.json();
      setScript(data.script);
      setLocalScript(data.script);
    } catch {
      toast.error("Failed to generate script.");
    }
  }

  async function handleSelectHook(h: string) {
    setHook(h);
    await generateScript(h);
  }

  const canContinue = hook.length > 0 && (script.length > 0 || localScript.length > 0);

  return (
    <div className="space-y-6">
      {/* Hook section */}
      <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-semibold text-white">Viral Hook</h2>
            <p className="text-sm text-white/40 mt-0.5">The first 3 seconds that stop the scroll.</p>
          </div>
          <Button
            onClick={generateHooks}
            loading={loading}
            variant={hooks.length > 0 ? "secondary" : "primary"}
            size="sm"
            icon={hooks.length > 0 ? <RefreshCw className="w-3.5 h-3.5" /> : <Wand2 className="w-3.5 h-3.5" />}
          >
            {hooks.length > 0 ? "Regenerate" : "Generate hooks"}
          </Button>
        </div>

        {hooks.length === 0 && !loading && (
          <div className="text-center py-8 text-white/20 text-sm">
            Click &quot;Generate hooks&quot; to create viral hook variations
          </div>
        )}

        {loading && (
          <div className="flex items-center justify-center py-8 gap-3">
            <div className="w-5 h-5 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />
            <span className="text-sm text-white/40">Analyzing content and crafting hooks...</span>
          </div>
        )}

        <AnimatePresence>
          {hooks.length > 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-2"
            >
              {hooks.map((h, i) => (
                <motion.button
                  key={i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.08 }}
                  onClick={() => handleSelectHook(h)}
                  className={cn(
                    "w-full text-left p-4 rounded-xl border transition-all",
                    hook === h
                      ? "border-violet-500/40 bg-violet-500/5"
                      : "border-white/[0.06] hover:border-white/[0.12]"
                  )}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={cn(
                        "w-5 h-5 rounded-full border-2 flex-shrink-0 mt-0.5 flex items-center justify-center transition-colors",
                        hook === h ? "border-violet-500 bg-violet-500" : "border-white/20"
                      )}
                    >
                      {hook === h && <Check className="w-3 h-3 text-white" />}
                    </div>
                    <p className={cn("text-sm leading-relaxed", hook === h ? "text-white" : "text-white/60")}>
                      {h}
                    </p>
                  </div>
                </motion.button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Script section */}
      {(localScript || script) && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-6"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-semibold text-white">Script</h2>
              <p className="text-sm text-white/40 mt-0.5">Auto-generated based on your hook.</p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setEditingScript(!editingScript)}
              icon={<Edit3 className="w-3.5 h-3.5" />}
            >
              {editingScript ? "Done" : "Edit"}
            </Button>
          </div>

          {editingScript ? (
            <Textarea
              value={localScript}
              onChange={(e) => {
                setLocalScript(e.target.value);
                setScript(e.target.value);
              }}
              rows={10}
              className="text-sm"
            />
          ) : (
            <div className="bg-white/[0.02] rounded-xl p-4 text-sm text-white/70 leading-relaxed whitespace-pre-wrap">
              {localScript}
            </div>
          )}

          <div className="flex items-center gap-4 mt-3 text-xs text-white/20">
            <span>{localScript.split(" ").length} words</span>
            <span>~{form.duration}s</span>
            <span className="capitalize">{form.style}</span>
          </div>
        </motion.div>
      )}

      <div className="flex justify-between">
        <Button variant="ghost" onClick={onBack}>Back</Button>
        <Button onClick={onNext} disabled={!canContinue} size="lg">
          Continue to Voice →
        </Button>
      </div>
    </div>
  );
}
