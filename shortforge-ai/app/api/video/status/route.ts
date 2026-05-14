import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

const STATUS_TO_PIPELINE: Record<string, string> = {
  processing: "init",
  generating_script: "script",
  generating_voice: "voice",
  generating_subtitles: "subtitles",
  rendering: "assembly",
  completed: "done",
  failed: "error",
};

export async function GET(req: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const id = req.nextUrl.searchParams.get("id");
    if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

    const { data: project, error } = await supabase
      .from("video_projects")
      .select("*")
      .eq("id", id)
      .eq("user_id", user.id)
      .single();

    if (error || !project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    return NextResponse.json({
      status: project.status,
      pipeline_step: STATUS_TO_PIPELINE[project.status] ?? "init",
      progress: getProgress(project.status),
      error: project.error_message,
      project: project.status === "completed" ? project : undefined,
    });
  } catch (error) {
    console.error("Status check error:", error);
    return NextResponse.json({ error: "Failed to get status" }, { status: 500 });
  }
}

function getProgress(status: string): number {
  const progressMap: Record<string, number> = {
    processing: 10,
    generating_script: 25,
    generating_voice: 50,
    generating_subtitles: 70,
    rendering: 85,
    completed: 100,
    failed: 0,
  };
  return progressMap[status] ?? 0;
}
