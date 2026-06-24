"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, XCircle, ChevronLeft, ChevronRight, RotateCcw } from "lucide-react";
import { cn, getScoreColor, getScoreLabel } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import type { QuizQuestion } from "@/types";

interface QuizPanelProps {
  questions: QuizQuestion[];
}

export function QuizPanel({ questions }: QuizPanelProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [showResults, setShowResults] = useState(false);

  const question = questions[currentIndex];
  const isAnswered = selectedIndex !== null;
  const isCorrect = selectedIndex === question.correctIndex;
  const progress = ((currentIndex + (isAnswered ? 1 : 0)) / questions.length) * 100;

  const handleSelect = (index: number) => {
    if (isAnswered) return;
    setSelectedIndex(index);
    const correct = index === question.correctIndex;
    if (correct) setScore((s) => s + 1);
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((i) => i + 1);
      setSelectedIndex(null);
    } else {
      setShowResults(true);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex((i) => i - 1);
      setSelectedIndex(null);
    }
  };

  const handleReset = () => {
    setCurrentIndex(0);
    setSelectedIndex(null);
    setScore(0);
    setShowResults(false);
  };

  if (showResults) {
    const percentage = Math.round((score / questions.length) * 100);
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="mx-auto max-w-lg"
      >
        <Card glow className="text-center">
          <CardContent className="space-y-6 py-10">
            <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-brand-500/20 to-violet-500/20 ring-2 ring-brand-500/30">
              <span className={cn("font-display text-3xl font-bold", getScoreColor(percentage))}>
                {percentage}%
              </span>
            </div>
            <div>
              <h3 className="font-display text-2xl font-bold text-white">
                {getScoreLabel(percentage)}
              </h3>
              <p className="mt-2 text-zinc-400">
                You got {score} out of {questions.length} questions correct
              </p>
            </div>
            <Button onClick={handleReset} size="lg">
              <RotateCcw className="h-4 w-4" />
              Retake Quiz
            </Button>
          </CardContent>
        </Card>
      </motion.div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center justify-between">
        <Badge variant="brand">
          Question {currentIndex + 1} of {questions.length}
        </Badge>
        <span className="text-sm text-zinc-500">Score: {score}/{questions.length}</span>
      </div>

      <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-brand-500 to-violet-500"
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.3 }}
        />
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={currentIndex}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.25 }}
        >
          <Card>
            <CardContent className="space-y-6">
              <h3 className="text-lg font-medium leading-relaxed text-white">
                {question.question}
              </h3>

              <div className="space-y-3">
                {question.options.map((option, i) => {
                  const isSelected = selectedIndex === i;
                  const isCorrectOption = i === question.correctIndex;
                  let state: "default" | "selected" | "correct" | "incorrect" = "default";

                  if (isAnswered) {
                    if (isCorrectOption) state = "correct";
                    else if (isSelected) state = "incorrect";
                  } else if (isSelected) {
                    state = "selected";
                  }

                  return (
                    <button
                      key={i}
                      onClick={() => handleSelect(i)}
                      disabled={isAnswered}
                      className={cn(
                        "flex w-full items-center gap-3 rounded-xl border p-4 text-left text-sm transition-all",
                        state === "default" &&
                          "border-white/10 bg-white/[0.02] hover:border-white/20 hover:bg-white/5",
                        state === "selected" && "border-brand-500/50 bg-brand-500/10",
                        state === "correct" && "border-emerald-500/50 bg-emerald-500/10",
                        state === "incorrect" && "border-rose-500/50 bg-rose-500/10",
                        isAnswered && "cursor-default"
                      )}
                    >
                      <span
                        className={cn(
                          "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold",
                          state === "default" && "bg-white/10 text-zinc-400",
                          state === "selected" && "bg-brand-500 text-white",
                          state === "correct" && "bg-emerald-500 text-white",
                          state === "incorrect" && "bg-rose-500 text-white"
                        )}
                      >
                        {String.fromCharCode(65 + i)}
                      </span>
                      <span className="flex-1 text-zinc-200">{option}</span>
                      {state === "correct" && (
                        <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                      )}
                      {state === "incorrect" && (
                        <XCircle className="h-5 w-5 text-rose-400" />
                      )}
                    </button>
                  );
                })}
              </div>

              <AnimatePresence>
                {isAnswered && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className={cn(
                      "overflow-hidden rounded-xl border p-4",
                      isCorrect
                        ? "border-emerald-500/30 bg-emerald-500/10"
                        : "border-amber-500/30 bg-amber-500/10"
                    )}
                  >
                    <p className="text-sm font-medium text-white">
                      {isCorrect ? "Correct!" : "Not quite"}
                    </p>
                    <p className="mt-1 text-sm text-zinc-400">{question.explanation}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </CardContent>
          </Card>
        </motion.div>
      </AnimatePresence>

      <div className="flex items-center justify-between">
        <Button
          variant="ghost"
          onClick={handlePrev}
          disabled={currentIndex === 0}
        >
          <ChevronLeft className="h-4 w-4" />
          Previous
        </Button>
        <Button onClick={handleNext} disabled={!isAnswered}>
          {currentIndex === questions.length - 1 ? "See Results" : "Next"}
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
