"use client";

import { motion } from "framer-motion";
import {
  Upload,
  FileText,
  Sparkles,
  Layers,
  ClipboardList,
  BookMarked,
  ArrowRight,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { UploadZone } from "@/components/upload/UploadZone";

const features = [
  {
    icon: ClipboardList,
    title: "Smart Quizzes",
    description: "Multiple-choice questions with detailed explanations",
    color: "from-blue-500 to-cyan-500",
  },
  {
    icon: Layers,
    title: "Flashcards",
    description: "Flip through key terms and concepts instantly",
    color: "from-violet-500 to-purple-500",
  },
  {
    icon: BookMarked,
    title: "AI Summaries",
    description: "Structured overviews with key points and study tips",
    color: "from-emerald-500 to-teal-500",
  },
  {
    icon: Sparkles,
    title: "Practice Tests",
    description: "Mixed-format questions to test your knowledge",
    color: "from-amber-500 to-orange-500",
  },
];

interface HeroSectionProps {
  onFileSelect: (file: File) => void;
  isLoading: boolean;
  error: string | null;
}

export function HeroSection({ onFileSelect, isLoading, error }: HeroSectionProps) {
  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
      <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="space-y-8"
        >
          <div className="space-y-4">
            <Badge variant="brand" className="px-3 py-1">
              <Sparkles className="h-3 w-3" />
              Powered by GPT-4
            </Badge>
            <h2 className="font-display text-4xl font-bold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
              Turn any PDF into{" "}
              <span className="gradient-text">study gold</span>
            </h2>
            <p className="max-w-lg text-lg text-zinc-400 leading-relaxed">
              Upload a document and watch AI transform it into quizzes,
              flashcards, summaries, and practice tests — in seconds.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            {["No signup required", "10MB max", "Instant results"].map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-zinc-400"
              >
                {tag}
              </span>
            ))}
          </div>

          <div className="hidden lg:flex items-center gap-2 text-sm text-zinc-500">
            <FileText className="h-4 w-4" />
            <span>Works with textbooks, lecture notes, research papers & more</span>
            <ArrowRight className="h-4 w-4 text-brand-400" />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
        >
          <UploadZone
            onFileSelect={onFileSelect}
            isLoading={isLoading}
            error={error}
          />
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.3 }}
        className="mt-20 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        {features.map((feature, i) => (
          <motion.div
            key={feature.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 + i * 0.1 }}
          >
            <Card hover className="group h-full p-5">
              <div
                className={`mb-4 inline-flex rounded-xl bg-gradient-to-br ${feature.color} p-2.5 shadow-lg`}
              >
                <feature.icon className="h-5 w-5 text-white" />
              </div>
              <h3 className="font-display mb-1.5 font-semibold text-white">
                {feature.title}
              </h3>
              <p className="text-sm text-zinc-400">{feature.description}</p>
            </Card>
          </motion.div>
        ))}
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
        className="mt-16 text-center"
      >
        <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-zinc-400">
          <Upload className="h-4 w-4 text-brand-400" />
          Drop your PDF above to get started
        </div>
      </motion.div>
    </section>
  );
}
