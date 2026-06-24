"use client";

import { motion } from "framer-motion";
import { Sparkles, Zap, BookOpen, Brain } from "lucide-react";
import { Badge } from "@/components/ui/Badge";

export function Header() {
  return (
    <motion.header
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="sticky top-0 z-50 border-b border-white/5 bg-surface/80 backdrop-blur-xl"
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-violet-600 shadow-glow">
            <Brain className="h-5 w-5 text-white" />
            <div className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-surface" />
          </div>
          <div>
            <h1 className="font-display text-lg font-bold tracking-tight text-white">
              AI PDF Quizzer
              <span className="gradient-text ml-1">Pro</span>
            </h1>
            <p className="hidden text-xs text-zinc-500 sm:block">
              Intelligent study material generator
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Badge variant="brand" className="hidden sm:inline-flex">
            <Sparkles className="h-3 w-3" />
            AI Powered
          </Badge>
          <div className="hidden items-center gap-4 text-xs text-zinc-500 md:flex">
            <span className="flex items-center gap-1.5">
              <Zap className="h-3.5 w-3.5 text-amber-400" />
              Instant generation
            </span>
            <span className="flex items-center gap-1.5">
              <BookOpen className="h-3.5 w-3.5 text-brand-400" />
              4 study modes
            </span>
          </div>
        </div>
      </div>
    </motion.header>
  );
}
