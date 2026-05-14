import { NextRequest, NextResponse } from "next/server";
import { openai } from "@/lib/openai/client";
import { createClient } from "@/lib/supabase/server";

const HOOK_FORMULAS = {
  tiktok: [
    "Bold controversial statement",
    "Personal transformation story opener",
    "Shocking statistic",
    "Direct challenge to viewer",
    "\"Nobody tells you this\" reveal",
  ],
  instagram: [
    "Lifestyle aspiration hook",
    "Behind-the-scenes exclusive",
    "Before/after transformation",
    "Quick tip promise",
    "Aesthetic story opener",
  ],
  youtube: [
    "Problem-solution promise",
    "Curiosity gap opener",
    "List/number hook",
    "Tutorial promise",
    "Story-driven hook",
  ],
  linkedin: [
    "Career insight / lesson learned",
    "Business result reveal",
    "Industry contrarian take",
    "Leadership story opener",
    "Data-backed claim",
  ],
};

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { input_content, input_type, platform, style, duration } = await req.json();

    const formulas = HOOK_FORMULAS[platform as keyof typeof HOOK_FORMULAS] ?? HOOK_FORMULAS.tiktok;

    const prompt = `You are a viral short-video content expert specializing in ${platform} content.

Generate 5 powerful viral hooks for a ${duration}-second ${style} video about:
"${input_content}"

Input type: ${input_type}
Platform: ${platform}
Style: ${style}

Hook formulas to use (one per hook):
${formulas.map((f, i) => `${i + 1}. ${f}`).join("\n")}

Requirements for each hook:
- Maximum 15 words
- Creates instant curiosity or emotional reaction
- Optimized for ${platform} algorithm
- No clickbait — must deliver on the promise
- Conversational and authentic tone
- Start with a strong action word or number

Return ONLY a JSON object with this exact structure:
{
  "hooks": ["hook1", "hook2", "hook3", "hook4", "hook5"],
  "selected_hook": "the most viral hook from the list"
}`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" },
      temperature: 0.8,
      max_tokens: 600,
    });

    const content = response.choices[0].message.content;
    if (!content) throw new Error("No content from AI");

    const result = JSON.parse(content);

    // Log usage
    await supabase.from("usage_logs").insert({
      user_id: user.id,
      action: "generate_hook",
      tokens_used: response.usage?.total_tokens ?? 0,
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error("Hook generation error:", error);
    return NextResponse.json({ error: "Failed to generate hooks" }, { status: 500 });
  }
}
