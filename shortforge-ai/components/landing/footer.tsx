import Link from "next/link";
import { Zap } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-white/[0.05] py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-12">
          {/* Brand */}
          <div className="col-span-1">
            <Link href="/" className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-violet-600 flex items-center justify-center">
                <Zap className="w-4 h-4 text-white fill-white" />
              </div>
              <span className="font-semibold text-white">ShortForge</span>
              <span className="text-violet-400 font-semibold">AI</span>
            </Link>
            <p className="text-sm text-white/30 leading-relaxed">
              The AI platform for creating viral short videos at scale.
            </p>
          </div>

          {/* Links */}
          <div>
            <h4 className="text-sm font-medium text-white/70 mb-4">Product</h4>
            <ul className="space-y-2">
              {["Features", "Templates", "Pricing", "Changelog"].map((item) => (
                <li key={item}>
                  <Link href="#" className="text-sm text-white/30 hover:text-white/60 transition-colors">
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-medium text-white/70 mb-4">Resources</h4>
            <ul className="space-y-2">
              {["Documentation", "API Reference", "Blog", "Support"].map((item) => (
                <li key={item}>
                  <Link href="#" className="text-sm text-white/30 hover:text-white/60 transition-colors">
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-medium text-white/70 mb-4">Company</h4>
            <ul className="space-y-2">
              {["About", "Privacy", "Terms", "Contact"].map((item) => (
                <li key={item}>
                  <Link href="#" className="text-sm text-white/30 hover:text-white/60 transition-colors">
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between pt-8 border-t border-white/[0.05]">
          <p className="text-xs text-white/20">
            © 2025 ShortForge AI. All rights reserved.
          </p>
          <div className="flex items-center gap-4 mt-4 sm:mt-0">
            <span className="text-xs text-white/20">Built with</span>
            <div className="flex items-center gap-2">
              {["GPT-4o", "Claude", "ElevenLabs", "Supabase"].map((tech) => (
                <span
                  key={tech}
                  className="text-xs px-2 py-0.5 rounded-full border border-white/10 text-white/30"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
