"use client";

import { motion } from "framer-motion";
import { Lightbulb, ListChecks, BookOpen, Sparkles } from "lucide-react";
import { Card, CardContent, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import type { Summary } from "@/types";

interface SummaryPanelProps {
  summary: Summary;
}

export function SummaryPanel({ summary }: SummaryPanelProps) {
  return (
    <div className="space-y-6">
      <Card glow className="overflow-hidden">
        <CardContent className="relative">
          <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-brand-500/10 blur-3xl" />
          <div className="relative space-y-4">
            <div className="flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-brand-400" />
              <CardTitle>{summary.title}</CardTitle>
            </div>
            <p className="text-base leading-relaxed text-zinc-300">{summary.overview}</p>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardContent>
            <div className="mb-4 flex items-center gap-2">
              <ListChecks className="h-5 w-5 text-emerald-400" />
              <CardTitle>Key Points</CardTitle>
              <Badge variant="success">{summary.keyPoints.length}</Badge>
            </div>
            <ul className="space-y-3">
              {summary.keyPoints.map((point, i) => (
                <motion.li
                  key={i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="flex gap-3 text-sm text-zinc-300"
                >
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/20 text-xs font-bold text-emerald-400">
                    {i + 1}
                  </span>
                  {point}
                </motion.li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <div className="mb-4 flex items-center gap-2">
              <Lightbulb className="h-5 w-5 text-amber-400" />
              <CardTitle>Study Tips</CardTitle>
            </div>
            <ul className="space-y-3">
              {summary.studyTips.map((tip, i) => (
                <motion.li
                  key={i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="flex gap-3 rounded-lg border border-amber-500/10 bg-amber-500/5 p-3 text-sm text-zinc-300"
                >
                  <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                  {tip}
                </motion.li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-4">
        <h3 className="font-display text-lg font-semibold text-white">Sections</h3>
        <div className="grid gap-4 md:grid-cols-2">
          {summary.sections.map((section, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
            >
              <Card hover>
                <CardContent>
                  <h4 className="mb-2 font-medium text-brand-300">{section.heading}</h4>
                  <p className="text-sm leading-relaxed text-zinc-400">{section.content}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
