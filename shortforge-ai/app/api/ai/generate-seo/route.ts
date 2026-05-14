import { NextRequest, NextResponse } from "next/server";
import { openai } from "@/lib/openai/client";
import { createClient } from "@/lib/supabase/server";

const HASHTAG_COUNTS = { tiktok: 8, instagram: 15, youtube: 5, linkedin: 6 };
const CTA_BY_PLATFORM = {
  tiktok: "Follow for more tips like this!",
  instagram: "Save this for later and follow for daily content!",
  youtube: "Subscribe for more videos like this!",
  linkedin: "Follow for more business insights.",
};

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { script, hook, platform, style } = await req.json();

    const hashtagCount = HASHTAG_COUNTS[platform as keyof typeof HASHTAG_COUNTS] ?? 8;
    const defaultCTA = CTA_BY_PLATFORM[platform as keyof typeof CTA_BY_PLATFORM];

    const prompt = `You are a social media SEO expert specializing in ${platform}.

Based on this video script, generate complete SEO metadata:

Hook: "${hook}"
Script excerpt: "${script?.slice(0, 300)}..."
Platform: ${platform}
Style: ${style}

Generate:
1. An optimized title (max 70 chars) with the main keyword naturally integrated
2. A compelling description (150-200 chars) that includes a hook and CTA
3. ${hashtagCount} hashtags: mix of viral (high volume), niche (medium), and branded
4. 5 SEO keywords for discoverability
5. A platform-specific CTA

Return ONLY JSON:
{
  "title": "Optimized video title",
  "description": "Compelling description with CTA",
  "hashtags": ["hashtag1", "hashtag2", ...],
  "keywords": ["keyword1", "keyword2", "keyword3", "keyword4", "keyword5"],
  "cta": "${defaultCTA}"
}

Important: hashtags without # prefix, no spaces in hashtags.`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" },
      temperature: 0.7,
      max_tokens: 500,
    });

    const content = response.choices[0].message.content;
    if (!content) throw new Error("No content from AI");

    const result = JSON.parse(content);

    await supabase.from("usage_logs").insert({
      user_id: user.id,
      action: "generate_seo",
      tokens_used: response.usage?.total_tokens ?? 0,
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error("SEO generation error:", error);
    return NextResponse.json({ error: "Failed to generate SEO" }, { status: 500 });
  }
}
