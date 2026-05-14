export type Platform = "tiktok" | "instagram" | "youtube" | "linkedin";

export type VideoFormat = "9:16" | "1:1" | "16:9";

export type VideoDuration = 15 | 30 | 60;

export type VideoStyle =
  | "business"
  | "corporate"
  | "storytelling"
  | "motivation"
  | "luxury"
  | "ai"
  | "logistics"
  | "wellness"
  | "educational";

export type VideoStatus =
  | "draft"
  | "processing"
  | "generating_script"
  | "generating_voice"
  | "generating_subtitles"
  | "rendering"
  | "completed"
  | "failed";

export type VoiceTone = "neutral" | "energetic" | "calm" | "professional" | "inspiring";

export type InputType = "topic" | "prompt" | "text" | "transcript" | "url";

export interface VideoProject {
  id: string;
  user_id: string;
  title: string;
  status: VideoStatus;
  platform: Platform;
  format: VideoFormat;
  duration: VideoDuration;
  style: VideoStyle;
  input_type: InputType;
  input_content: string;
  hook: string | null;
  script: string | null;
  storyboard: StoryboardScene[] | null;
  voice_config: VoiceConfig | null;
  seo_data: SEOData | null;
  video_url: string | null;
  thumbnail_url: string | null;
  viral_score: number | null;
  generation_time_ms: number | null;
  created_at: string;
  updated_at: string;
}

export interface StoryboardScene {
  id: string;
  order: number;
  text: string;
  duration: number;
  visual_description: string;
  transition: "cut" | "fade" | "slide" | "zoom";
}

export interface VoiceConfig {
  voice_id: string;
  voice_name: string;
  tone: VoiceTone;
  speed: number;
  energy: number;
  emotion: string;
  audio_url?: string;
}

export interface SEOData {
  title: string;
  description: string;
  hashtags: string[];
  keywords: string[];
  cta: string;
}

export interface UserProfile {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  plan: "free" | "pro" | "enterprise";
  videos_generated: number;
  credits_remaining: number;
  created_at: string;
}

export interface DashboardStats {
  total_videos: number;
  videos_this_month: number;
  avg_viral_score: number;
  avg_generation_time: number;
  top_platform: Platform;
}

export interface GenerationStep {
  id: string;
  label: string;
  status: "pending" | "active" | "completed" | "error";
  progress?: number;
}

export interface CreateVideoForm {
  input_type: InputType;
  input_content: string;
  platform: Platform;
  duration: VideoDuration;
  style: VideoStyle;
  voice_tone: VoiceTone;
  voice_id?: string;
}

export interface ElevenLabsVoice {
  voice_id: string;
  name: string;
  category: string;
  preview_url?: string;
  labels?: Record<string, string>;
}

export interface GenerateHookResponse {
  hooks: string[];
  selected_hook: string;
}

export interface GenerateScriptResponse {
  script: string;
  scenes: StoryboardScene[];
  word_count: number;
  estimated_duration: number;
}

export interface GenerateVoiceResponse {
  audio_url: string;
  duration_seconds: number;
}

export interface GenerateSEOResponse {
  title: string;
  description: string;
  hashtags: string[];
  keywords: string[];
  cta: string;
}

export interface VideoTemplate {
  id: string;
  name: string;
  style: VideoStyle;
  platform: Platform;
  duration: VideoDuration;
  preview_url: string;
  description: string;
  is_premium: boolean;
}
