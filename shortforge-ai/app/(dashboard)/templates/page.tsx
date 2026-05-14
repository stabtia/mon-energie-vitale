import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Lock, ArrowRight } from "lucide-react";
import type { VideoTemplate } from "@/types";

export const metadata = { title: "Templates" };

const STYLE_PREVIEWS: Record<string, { emoji: string; gradient: string }> = {
  business: { emoji: "📈", gradient: "from-blue-900/40 to-black" },
  corporate: { emoji: "🏢", gradient: "from-slate-900/40 to-black" },
  storytelling: { emoji: "📖", gradient: "from-amber-900/30 to-black" },
  motivation: { emoji: "🔥", gradient: "from-orange-900/30 to-black" },
  luxury: { emoji: "✨", gradient: "from-yellow-900/30 to-black" },
  ai: { emoji: "🤖", gradient: "from-violet-900/40 to-black" },
  logistics: { emoji: "🚛", gradient: "from-emerald-900/30 to-black" },
  wellness: { emoji: "🧘", gradient: "from-teal-900/30 to-black" },
};

export default async function TemplatesPage() {
  const supabase = await createClient();
  const { data: templates } = await supabase
    .from("video_templates")
    .select("*")
    .order("created_at");

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white">Templates</h1>
        <p className="text-white/40 text-sm mt-1">
          Pre-built video styles for every use case and platform.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {(templates as VideoTemplate[] ?? []).map((template) => {
          const preview = STYLE_PREVIEWS[template.style] ?? { emoji: "🎬", gradient: "from-violet-900/30 to-black" };

          return (
            <div
              key={template.id}
              className="rounded-2xl border border-white/[0.06] bg-white/[0.02] overflow-hidden group hover:border-white/[0.10] transition-all"
            >
              {/* Preview */}
              <div className={`aspect-video bg-gradient-to-br ${preview.gradient} flex items-center justify-center relative`}>
                <span className="text-5xl">{preview.emoji}</span>
                {template.is_premium && (
                  <div className="absolute top-2 right-2">
                    <Badge variant="yellow" size="sm">
                      <Lock className="w-2.5 h-2.5" />
                      Pro
                    </Badge>
                  </div>
                )}
                <div className="absolute bottom-2 left-2">
                  <Badge variant="default" size="sm">{template.duration}s</Badge>
                </div>
              </div>

              {/* Info */}
              <div className="p-4">
                <h3 className="text-sm font-semibold text-white mb-1">{template.name}</h3>
                <p className="text-xs text-white/30 mb-3 line-clamp-2">{template.description}</p>
                <div className="flex items-center gap-2">
                  <Badge variant="violet" size="sm" className="capitalize">{template.style}</Badge>
                  <Badge variant="default" size="sm" className="capitalize">{template.platform}</Badge>
                </div>
              </div>

              <div className="px-4 pb-4">
                <Link href={`/create?template=${template.id}&style=${template.style}&platform=${template.platform}&duration=${template.duration}`}>
                  <Button
                    variant={template.is_premium ? "outline" : "secondary"}
                    size="sm"
                    className="w-full"
                    icon={<ArrowRight className="w-3.5 h-3.5" />}
                    iconPosition="right"
                  >
                    Use template
                  </Button>
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
