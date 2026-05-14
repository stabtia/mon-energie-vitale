import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "@/styles/globals.css";
import { Toaster } from "sonner";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "ShortForge AI — Generate Viral Short Videos with AI",
    template: "%s | ShortForge AI",
  },
  description:
    "Create professional short videos for TikTok, Instagram Reels, YouTube Shorts, and LinkedIn in seconds. AI-powered hook generation, scripting, voice, and video editing.",
  keywords: [
    "AI video generator",
    "short video AI",
    "TikTok video maker",
    "Instagram Reels generator",
    "YouTube Shorts AI",
    "video automation",
    "viral content creator",
  ],
  authors: [{ name: "ShortForge AI" }],
  creator: "ShortForge AI",
  openGraph: {
    type: "website",
    locale: "en_US",
    title: "ShortForge AI — Generate Viral Short Videos with AI",
    description: "Create professional short videos for social media in seconds with AI.",
    siteName: "ShortForge AI",
  },
  twitter: {
    card: "summary_large_image",
    title: "ShortForge AI",
    description: "Generate viral short videos with AI in seconds.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  themeColor: "#030303",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground min-h-screen`}
      >
        {children}
        <Toaster
          theme="dark"
          position="bottom-right"
          toastOptions={{
            style: {
              background: "rgba(13,13,13,0.95)",
              border: "1px solid rgba(255,255,255,0.08)",
              color: "#fafafa",
            },
          }}
        />
      </body>
    </html>
  );
}
