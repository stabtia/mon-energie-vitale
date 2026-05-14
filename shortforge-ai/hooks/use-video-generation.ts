"use client";

import { useState, useCallback } from "react";
import { toast } from "sonner";
import type { VideoProject } from "@/types";

interface GenerationState {
  projectId: string | null;
  status: string;
  progress: number;
  project: VideoProject | null;
  error: string | null;
}

export function useVideoGeneration() {
  const [state, setState] = useState<GenerationState>({
    projectId: null,
    status: "idle",
    progress: 0,
    project: null,
    error: null,
  });

  const startGeneration = useCallback(async (payload: Record<string, unknown>) => {
    setState((prev) => ({ ...prev, status: "starting", error: null }));

    try {
      const res = await fetch("/api/video/render", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error ?? "Failed to start generation");
      }

      const { project_id } = await res.json();
      setState((prev) => ({ ...prev, projectId: project_id, status: "processing" }));

      return project_id;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Generation failed";
      setState((prev) => ({ ...prev, status: "error", error: message }));
      toast.error(message);
      return null;
    }
  }, []);

  const pollStatus = useCallback(async (projectId: string): Promise<VideoProject | null> => {
    const maxAttempts = 60;
    let attempt = 0;

    while (attempt < maxAttempts) {
      await new Promise((r) => setTimeout(r, 3000));
      attempt++;

      try {
        const res = await fetch(`/api/video/status?id=${projectId}`);
        if (!res.ok) continue;

        const data = await res.json();
        setState((prev) => ({
          ...prev,
          status: data.status,
          progress: data.progress ?? prev.progress,
        }));

        if (data.status === "completed" && data.project) {
          setState((prev) => ({ ...prev, project: data.project }));
          return data.project;
        }

        if (data.status === "failed") {
          setState((prev) => ({
            ...prev,
            error: data.error ?? "Generation failed",
          }));
          toast.error(data.error ?? "Video generation failed");
          return null;
        }
      } catch {
        // Continue on network error
      }
    }

    setState((prev) => ({ ...prev, error: "Generation timed out" }));
    return null;
  }, []);

  const reset = useCallback(() => {
    setState({ projectId: null, status: "idle", progress: 0, project: null, error: null });
  }, []);

  return { ...state, startGeneration, pollStatus, reset };
}
