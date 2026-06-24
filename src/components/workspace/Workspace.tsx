"use client";

import { motion } from "framer-motion";
import {
  FileText,
  RotateCcw,
  BookOpen,
  ClipboardList,
  Layers,
  GraduationCap,
} from "lucide-react";
import { cn, formatFileSize } from "@/lib/utils";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import type { UploadedDocument, WorkspaceTab, GeneratedContent } from "@/types";
import { SummaryPanel } from "@/components/workspace/SummaryPanel";
import { QuizPanel } from "@/components/workspace/QuizPanel";
import { FlashcardsPanel } from "@/components/workspace/FlashcardsPanel";
import { PracticeTestPanel } from "@/components/workspace/PracticeTestPanel";

const tabs: { id: WorkspaceTab; label: string; icon: typeof BookOpen; count?: (c: GeneratedContent) => number }[] = [
  { id: "summary", label: "Summary", icon: BookOpen },
  { id: "quiz", label: "Quiz", icon: ClipboardList, count: (c) => c.quiz.length },
  { id: "flashcards", label: "Flashcards", icon: Layers, count: (c) => c.flashcards.length },
  { id: "practice", label: "Practice Test", icon: GraduationCap, count: (c) => c.practiceTest.length },
];

interface WorkspaceProps {
  document: UploadedDocument;
  content: GeneratedContent;
  activeTab: WorkspaceTab;
  onTabChange: (tab: WorkspaceTab) => void;
  onReset: () => void;
}

export function Workspace({
  document,
  content,
  activeTab,
  onTabChange,
  onReset,
}: WorkspaceProps) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500/20 to-violet-500/20 ring-1 ring-brand-500/30">
            <FileText className="h-6 w-6 text-brand-400" />
          </div>
          <div className="min-w-0">
            <h2 className="truncate font-display text-xl font-bold text-white sm:text-2xl">
              {content.documentTitle || content.summary.title}
            </h2>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-zinc-500">
              <span className="truncate">{document.fileName}</span>
              <span>·</span>
              <span>{document.pageCount} pages</span>
              <span>·</span>
              <span>{formatFileSize(document.fileSize)}</span>
            </div>
          </div>
        </div>
        <Button variant="outline" size="sm" onClick={onReset} className="shrink-0">
          <RotateCcw className="h-4 w-4" />
          New PDF
        </Button>
      </motion.div>

      <div className="mb-6 flex gap-1 overflow-x-auto rounded-xl border border-white/10 bg-surface-raised/60 p-1">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          const count = tab.count?.(content);
          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={cn(
                "relative flex shrink-0 items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-all",
                isActive
                  ? "text-white"
                  : "text-zinc-500 hover:text-zinc-300"
              )}
            >
              {isActive && (
                <motion.div
                  layoutId="activeTab"
                  className="absolute inset-0 rounded-lg bg-white/10 shadow-sm"
                  transition={{ type: "spring", bounce: 0.2, duration: 0.5 }}
                />
              )}
              <span className="relative flex items-center gap-2">
                <Icon className={cn("h-4 w-4", isActive && "text-brand-400")} />
                {tab.label}
                {count !== undefined && (
                  <Badge variant={isActive ? "brand" : "default"} className="text-[10px]">
                    {count}
                  </Badge>
                )}
              </span>
            </button>
          );
        })}
      </div>

      <motion.div
        key={activeTab}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        {activeTab === "summary" && <SummaryPanel summary={content.summary} />}
        {activeTab === "quiz" && <QuizPanel questions={content.quiz} />}
        {activeTab === "flashcards" && <FlashcardsPanel cards={content.flashcards} />}
        {activeTab === "practice" && <PracticeTestPanel questions={content.practiceTest} />}
      </motion.div>
    </div>
  );
}
