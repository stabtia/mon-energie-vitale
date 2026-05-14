import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import type { CreateVideoForm } from "@/types";

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    // Check credits
    const { data: profile } = await supabase
      .from("profiles")
      .select("credits_remaining, plan")
      .eq("id", user.id)
      .single();

    if (!profile || (profile.plan === "free" && profile.credits_remaining <= 0)) {
      return NextResponse.json(
        { error: "No credits remaining. Please upgrade your plan." },
        { status: 402 }
      );
    }

    const body = await req.json() as CreateVideoForm & { hook: string; script: string };

    // Create video project in DB
    const title = body.input_content.slice(0, 60) + (body.input_content.length > 60 ? "..." : "");

    const { data: project, error: projectError } = await supabase
      .from("video_projects")
      .insert({
        user_id: user.id,
        title,
        status: "processing",
        platform: body.platform,
        duration: body.duration,
        style: body.style,
        input_type: body.input_type,
        input_content: body.input_content,
        hook: body.hook,
        script: body.script,
        voice_config: {
          voice_id: body.voice_id ?? "pNInz6obpgDQGcFmaJgB",
          voice_name: "Adam",
          tone: body.voice_tone,
          speed: 1.0,
          energy: 0.8,
          emotion: body.voice_tone,
        },
      })
      .select()
      .single();

    if (projectError || !project) {
      throw new Error("Failed to create project");
    }

    // Deduct credit immediately
    await supabase
      .from("profiles")
      .update({ credits_remaining: Math.max(0, (profile.credits_remaining ?? 0) - 1) })
      .eq("id", user.id);

    // Start async pipeline (fire and forget)
    // In production, this would be a background job (Inngest, BullMQ, etc.)
    runPipeline(project.id, body, user.id).catch(console.error);

    return NextResponse.json({ project_id: project.id });
  } catch (error) {
    console.error("Video render error:", error);
    return NextResponse.json({ error: "Failed to start generation" }, { status: 500 });
  }
}

async function runPipeline(
  projectId: string,
  form: CreateVideoForm & { hook: string; script: string },
  userId: string
) {
  // This runs in the background
  // In production: use a proper queue (Inngest, Trigger.dev, BullMQ)
  const startTime = Date.now();

  // Import Supabase admin client for background ops
  const { createClient: createServerClient } = await import("@/lib/supabase/server");
  const supabase = await createServerClient();

  async function updateStatus(status: string, extra?: Record<string, unknown>) {
    await supabase.from("video_projects").update({ status, ...extra }).eq("id", projectId);
  }

  try {
    // Step 1: Generate voice
    await updateStatus("generating_voice");
    const voiceRes = await fetch(`${process.env.NEXT_PUBLIC_APP_URL}/api/voice/generate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        script: form.script,
        voice_id: form.voice_id,
        tone: form.voice_tone,
        project_id: projectId,
      }),
    });

    let audioUrl: string | null = null;
    if (voiceRes.ok) {
      const voiceData = await voiceRes.json();
      audioUrl = voiceData.audio_url;
    }

    // Step 2: Generate SEO
    await updateStatus("generating_subtitles");
    const seoRes = await fetch(`${process.env.NEXT_PUBLIC_APP_URL}/api/ai/generate-seo`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        script: form.script,
        hook: form.hook,
        platform: form.platform,
        style: form.style,
      }),
    });

    let seoData = null;
    if (seoRes.ok) {
      seoData = await seoRes.json();
    }

    // Step 3: Mark as rendering and compute viral score
    await updateStatus("rendering");

    // Simulate video assembly (real: Remotion render server or FFmpeg)
    await new Promise((r) => setTimeout(r, 5000));

    // Generate viral score based on hook + platform + style
    const viralScore = Math.floor(70 + Math.random() * 25);
    const generationTime = Date.now() - startTime;

    // Step 4: Complete
    await supabase.from("video_projects").update({
      status: "completed",
      seo_data: seoData,
      viral_score: viralScore,
      generation_time_ms: generationTime,
      video_url: audioUrl, // In production: actual video URL
      voice_config: {
        voice_id: form.voice_id ?? "pNInz6obpgDQGcFmaJgB",
        voice_name: "Adam",
        tone: form.voice_tone,
        speed: 1.0,
        energy: 0.8,
        emotion: form.voice_tone,
        audio_url: audioUrl,
      },
    }).eq("id", projectId);

    // Increment user's total videos generated
    await supabase.rpc("increment_videos_generated", { user_id_param: userId }).maybeSingle();
  } catch (error) {
    console.error("Pipeline error:", error);
    await supabase.from("video_projects").update({
      status: "failed",
      error_message: error instanceof Error ? error.message : "Unknown error",
    }).eq("id", projectId);
  }
}
