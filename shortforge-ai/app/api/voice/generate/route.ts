import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

const ELEVENLABS_API = "https://api.elevenlabs.io/v1";

const TONE_SETTINGS: Record<string, { stability: number; similarity_boost: number; style: number; use_speaker_boost: boolean }> = {
  professional: { stability: 0.75, similarity_boost: 0.85, style: 0.2, use_speaker_boost: true },
  energetic: { stability: 0.45, similarity_boost: 0.8, style: 0.8, use_speaker_boost: true },
  calm: { stability: 0.9, similarity_boost: 0.9, style: 0.05, use_speaker_boost: false },
  inspiring: { stability: 0.6, similarity_boost: 0.85, style: 0.6, use_speaker_boost: true },
  neutral: { stability: 0.7, similarity_boost: 0.8, style: 0.3, use_speaker_boost: true },
};

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { script, voice_id, tone, project_id } = await req.json();

    const voiceSettings = TONE_SETTINGS[tone] ?? TONE_SETTINGS.professional;
    const voiceIdToUse = voice_id ?? "pNInz6obpgDQGcFmaJgB"; // Default: Adam

    // Call ElevenLabs TTS API
    const elevenRes = await fetch(`${ELEVENLABS_API}/text-to-speech/${voiceIdToUse}`, {
      method: "POST",
      headers: {
        "xi-api-key": process.env.ELEVENLABS_API_KEY!,
        "Content-Type": "application/json",
        "Accept": "audio/mpeg",
      },
      body: JSON.stringify({
        text: script,
        model_id: "eleven_turbo_v2",
        voice_settings: voiceSettings,
      }),
    });

    if (!elevenRes.ok) {
      const errText = await elevenRes.text();
      console.error("ElevenLabs error:", errText);
      throw new Error(`ElevenLabs API error: ${elevenRes.status}`);
    }

    const audioBuffer = await elevenRes.arrayBuffer();

    // Upload to Supabase Storage
    const fileName = `${user.id}/${project_id}/voice.mp3`;
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from("audio")
      .upload(fileName, audioBuffer, {
        contentType: "audio/mpeg",
        upsert: true,
      });

    if (uploadError) throw uploadError;

    const { data: { publicUrl } } = supabase.storage
      .from("audio")
      .getPublicUrl(fileName);

    // Estimate duration from word count
    const wordCount = script.split(/\s+/).length;
    const durationSeconds = Math.round(wordCount / 2.5);

    await supabase.from("usage_logs").insert({
      user_id: user.id,
      action: "generate_voice",
      metadata: { voice_id: voiceIdToUse, tone, characters: script.length },
    });

    return NextResponse.json({ audio_url: publicUrl, duration_seconds: durationSeconds });
  } catch (error) {
    console.error("Voice generation error:", error);
    return NextResponse.json({ error: "Failed to generate voice" }, { status: 500 });
  }
}
