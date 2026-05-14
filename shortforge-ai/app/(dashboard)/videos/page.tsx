import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { VideoCard } from "@/components/dashboard/video-card";
import { Button } from "@/components/ui/button";
import { Plus, Search } from "lucide-react";
import type { VideoProject } from "@/types";

export const metadata = { title: "My Videos" };

export default async function VideosPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: videos } = await supabase
    .from("video_projects")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">My Videos</h1>
          <p className="text-white/40 text-sm mt-1">
            {videos?.length ?? 0} video{(videos?.length ?? 0) !== 1 ? "s" : ""} total
          </p>
        </div>
        <Link href="/create">
          <Button size="md" icon={<Plus className="w-4 h-4" />}>
            New video
          </Button>
        </Link>
      </div>

      {(!videos || videos.length === 0) ? (
        <div className="rounded-2xl border border-dashed border-white/10 p-16 text-center">
          <div className="text-4xl mb-4">🎬</div>
          <h3 className="text-lg font-semibold text-white mb-2">No videos yet</h3>
          <p className="text-white/30 text-sm mb-6">
            Create your first AI-generated short video now.
          </p>
          <Link href="/create">
            <Button>Create your first video</Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {(videos as VideoProject[]).map((video) => (
            <VideoCard key={video.id} video={video} />
          ))}
        </div>
      )}
    </div>
  );
}
