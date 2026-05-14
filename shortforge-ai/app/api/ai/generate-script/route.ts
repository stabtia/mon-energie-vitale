import { NextRequest, NextResponse } from "next/server";
import { openai } from "@/lib/openai/client";
import { createClient } from "@/lib/supabase/server";

const WORDS_PER_SECOND = 2.5;

const STYLE_GUIDES = {
  business: "Professional, data-driven, action-oriented. Use specific numbers and results.",
  storytelling: "Narrative arc with conflict, turning point, and resolution. Personal and relatable.",
  motivation: "High energy, empowering language. Use 'you' often. End with a call to action.",
  educational: "Clear, logical structure. Explain concepts simply. Use analogies.",
  corporate: "Polished, authoritative. Professional jargon when appropriate.",
  luxury: "Refined, aspirational. Evoke emotion and desire. Slow, deliberate pacing.",
  ai: "Forward-thinking, innovative. Accessible tech language. Future-focused.",
  wellness: "Calm, nurturing, empathetic. Mind-body language. Positive framing.",
};

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { hook, input_content, platform, style, duration } = await req.json();

    const targetWords = Math.round(duration * WORDS_PER_SECOND);
    const styleGuide = STYLE_GUIDES[style as keyof typeof STYLE_GUIDES] ?? STYLE_GUIDES.business;
    const sceneCount = Math.max(3, Math.floor(duration / 10));

    const prompt = `You are an expert ${platform} video scriptwriter.

Write a complete ${duration}-second video script based on:
Hook: "${hook}"
Topic: "${input_content}"
Style: ${style} — ${styleGuide}
Target: ~${targetWords} words total

Requirements:
- Open with the hook verbatim
- Develop the story/argument in ${sceneCount - 2} scenes
- End with a strong CTA appropriate for ${platform}
- Natural spoken language, no jargon unless style requires
- Punchy sentences, average 8-10 words
- Include ${sceneCount} distinct scenes

Return ONLY a JSON object:
{
  "script": "Full script as spoken text, all scenes combined",
  "scenes": [
    {
      "id": "scene-1",
      "order": 1,
      "text": "Exact words for this scene",
      "duration": 10,
      "visual_description": "What happens on screen (b-roll, text overlay, etc.)",
      "transition": "cut"
    }
  ],
  "word_count": ${targetWords},
  "estimated_duration": ${duration}
}

Transition options: "cut", "fade", "slide", "zoom"`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" },
      temperature: 0.75,
      max_tokens: 1500,
    });

    const content = response.choices[0].message.content;
    if (!content) throw new Error("No content from AI");

    const result = JSON.parse(content);

    await supabase.from("usage_logs").insert({
      user_id: user.id,
      action: "generate_script",
      tokens_used: response.usage?.total_tokens ?? 0,
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error("Script generation error:", error);
    return NextResponse.json({ error: "Failed to generate script" }, { status: 500 });
  }
}
