"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, Check } from "lucide-react";
import { cn } from "@/lib/utils/cn";

interface SelectOption {
  value: string;
  label: string;
  icon?: React.ReactNode;
  description?: string;
}

interface SelectProps {
  options: SelectOption[];
  value?: string;
  onChange: (value: string) => void;
  placeholder?: string;
  label?: string;
  error?: string;
  className?: string;
}

export function Select({ options, value, onChange, placeholder = "Select...", label, error, className }: SelectProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const selected = options.find((o) => o.value === value);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className={cn("w-full", className)} ref={ref}>
      {label && (
        <label className="block text-sm font-medium text-white/70 mb-2">{label}</label>
      )}
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className={cn(
          "w-full flex items-center justify-between gap-2",
          "rounded-xl bg-white/5 border border-white/10 text-white",
          "px-4 py-3 text-sm transition-all duration-200",
          "focus:outline-none focus:border-violet-500/50",
          open && "border-violet-500/50 bg-white/[0.07]",
          error && "border-red-500/30"
        )}
      >
        <span className="flex items-center gap-2">
          {selected?.icon}
          <span className={selected ? "text-white" : "text-white/30"}>
            {selected?.label ?? placeholder}
          </span>
        </span>
        <ChevronDown
          className={cn(
            "w-4 h-4 text-white/30 transition-transform duration-200",
            open && "rotate-180"
          )}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.97 }}
            transition={{ duration: 0.15 }}
            className="absolute z-50 mt-1 w-full rounded-xl border border-white/10 bg-[#0d0d0d] shadow-xl shadow-black/50 overflow-hidden"
          >
            {options.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => { onChange(option.value); setOpen(false); }}
                className={cn(
                  "w-full flex items-center justify-between gap-3 px-4 py-3 text-sm",
                  "hover:bg-white/5 transition-colors text-left",
                  option.value === value ? "text-violet-400" : "text-white/70"
                )}
              >
                <span className="flex items-center gap-2">
                  {option.icon}
                  <span>
                    <div>{option.label}</div>
                    {option.description && (
                      <div className="text-xs text-white/30 mt-0.5">{option.description}</div>
                    )}
                  </span>
                </span>
                {option.value === value && <Check className="w-4 h-4" />}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {error && <p className="mt-1.5 text-xs text-red-400">{error}</p>}
    </div>
  );
}
