import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { StatsCards } from "@/components/dashboard/stats-cards";
import { VideoCard } from "@/components/dashboard/video-card";
import { Button } from "@/components/ui/button";
import { Plus, ArrowRight } from "lucide-react";
import type { DashboardStats, VideoProject } from "@/types";

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  // Fetch profile
  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, videos_generated, credits_remaining")
    .eq("id", user.id)
    .single();

  // Fetch recent videos
  const { data: videos } = await supabase
    .from("video_projects")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(6);

  // Build stats
  const completedVideos = (videos ?? []).filter((v) => v.status === "completed");
  const avgViralScore =
    completedVideos.length > 0
      ? Math.round(
          completedVideos.reduce((a, v) => a + (v.viral_score ?? 0), 0) /
            completedVideos.length
        )
      : 0;

  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const thisMonth = (videos ?? []).filter(
    (v) => new Date(v.created_at) >= startOfMonth
  ).length;

  const avgGenTime =
    completedVideos.length > 0
      ? completedVideos.reduce((a, v) => a + (v.generation_time_ms ?? 0), 0) /
        completedVideos.length
      : 0;

  const stats: DashboardStats = {
    total_videos: profile?.videos_generated ?? 0,
    videos_this_month: thisMonth,
    avg_viral_score: avgViralScore,
    avg_generation_time: avgGenTime,
    top_platform: "tiktok",
  };

  const firstName = profile?.full_name?.split(" ")[0] ?? "Creator";

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">
            Good morning, {firstName} 👋
          </h1>
          <p className="text-white/40 text-sm mt-1">
            Ready to create your next viral video?
          </p>
        </div>
        <Link href="/create">
          <Button size="md" icon={<Plus className="w-4 h-4" />}>
            New video
          </Button>
        </Link>
      </div>

      {/* Stats */}
      <StatsCards stats={stats} />

      {/* Quick create CTA (when no videos) */}
      {(!videos || videos.length === 0) && (
        <div className="rounded-2xl border border-dashed border-white/10 p-12 text-center">
          <div className="text-4xl mb-4">🎬</div>
          <h3 className="text-lg font-semibold text-white mb-2">
            Create your first video
          </h3>
          <p className="text-white/40 text-sm mb-6 max-w-sm mx-auto">
            Give ShortForge an idea, topic, or URL — and watch AI turn it into
            a viral short video in minutes.
          </p>
          <Link href="/create">
            <Button size="lg" icon={<ArrowRight className="w-4 h-4" />} iconPosition="right">
              Start creating
            </Button>
          </Link>
        </div>
      )}

      {/* Recent videos */}
      {videos && videos.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-white">Recent videos</h2>
            <Link
              href="/videos"
              className="text-sm text-violet-400 hover:text-violet-300 flex items-center gap-1"
            >
              View all
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {(videos as VideoProject[]).map((video) => (
              <VideoCard key={video.id} video={video} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
