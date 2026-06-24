"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Send,
  RotateCcw,
} from "lucide-react";
import { cn, getScoreColor, getScoreLabel } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import type { PracticeTestQuestion } from "@/types";

interface PracticeTestPanelProps {
  questions: PracticeTestQuestion[];
}

interface AnswerState {
  value: string;
  checked: boolean;
  isCorrect: boolean;
}

export function PracticeTestPanel({ questions }: PracticeTestPanelProps) {
  const [answers, setAnswers] = useState<Record<number, AnswerState>>({});
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const totalPoints = questions.reduce((sum, q) => sum + q.points, 0);
  const earnedPoints = questions.reduce((sum, q) => {
    const ans = answers[q.id];
    return sum + (ans?.checked && ans.isCorrect ? q.points : 0);
  }, 0);
  const percentage = totalPoints > 0 ? Math.round((earnedPoints / totalPoints) * 100) : 0;

  const checkAnswer = (question: PracticeTestQuestion, value: string): boolean => {
    const normalized = value.trim().toLowerCase();
    const correct = question.correctAnswer.trim().toLowerCase();
    if (question.type === "true_false") {
      return normalized === correct;
    }
    if (question.type === "multiple_choice") {
      return normalized === correct || value === question.correctAnswer;
    }
    return (
      normalized.includes(correct) ||
      correct.includes(normalized) ||
      normalized === correct
    );
  };

  const handleSubmitAnswer = (question: PracticeTestQuestion) => {
    const ans = answers[question.id];
    if (!ans?.value.trim()) return;

    const isCorrect = checkAnswer(question, ans.value);
    setAnswers((prev) => ({
      ...prev,
      [question.id]: { ...ans, checked: true, isCorrect },
    }));
    setExpandedId(question.id);
  };

  const handleSubmitAll = () => {
    const updated: Record<number, AnswerState> = { ...answers };
    questions.forEach((q) => {
      const ans = updated[q.id];
      if (ans?.value.trim()) {
        updated[q.id] = {
          ...ans,
          checked: true,
          isCorrect: checkAnswer(q, ans.value),
        };
      }
    });
    setAnswers(updated);
    setSubmitted(true);
  };

  const handleReset = () => {
    setAnswers({});
    setExpandedId(null);
    setSubmitted(false);
  };

  const answeredCount = Object.values(answers).filter((a) => a.checked).length;

  if (submitted) {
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
                {earnedPoints} / {totalPoints} points · {answeredCount}/{questions.length} answered
              </p>
            </div>
            <Button onClick={handleReset} size="lg">
              <RotateCcw className="h-4 w-4" />
              Retake Test
            </Button>
          </CardContent>
        </Card>
      </motion.div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div className="flex items-center justify-between">
        <Badge variant="brand">{questions.length} questions</Badge>
        <Button
          onClick={handleSubmitAll}
          disabled={Object.keys(answers).length === 0}
          size="sm"
        >
          Submit All
        </Button>
      </div>

      {questions.map((question, i) => {
        const ans = answers[question.id];
        const isExpanded = expandedId === question.id;

        return (
          <motion.div
            key={question.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
          >
            <Card
              className={cn(
                ans?.checked &&
                  (ans.isCorrect
                    ? "border-emerald-500/30"
                    : "border-rose-500/30")
              )}
            >
              <CardContent className="space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="mb-2 flex items-center gap-2">
                      <Badge variant="default">Q{i + 1}</Badge>
                      <Badge variant="default" className="capitalize">
                        {question.type.replace("_", " ")}
                      </Badge>
                      <span className="text-xs text-zinc-600">{question.points} pt</span>
                    </div>
                    <p className="font-medium text-white">{question.question}</p>
                  </div>
                  {ans?.checked && (
                    <CheckCircle2
                      className={cn(
                        "h-5 w-5 shrink-0",
                        ans.isCorrect ? "text-emerald-400" : "text-rose-400"
                      )}
                    />
                  )}
                </div>

                {question.type === "multiple_choice" && question.options && (
                  <div className="space-y-2">
                    {question.options.map((option, oi) => (
                      <button
                        key={oi}
                        onClick={() =>
                          !ans?.checked &&
                          setAnswers((prev) => ({
                            ...prev,
                            [question.id]: {
                              value: option,
                              checked: false,
                              isCorrect: false,
                            },
                          }))
                        }
                        disabled={ans?.checked}
                        className={cn(
                          "flex w-full items-center gap-2 rounded-lg border p-3 text-left text-sm transition-all",
                          ans?.value === option
                            ? "border-brand-500/50 bg-brand-500/10"
                            : "border-white/10 hover:border-white/20"
                        )}
                      >
                        {option}
                      </button>
                    ))}
                  </div>
                )}

                {question.type === "true_false" && (
                  <div className="flex gap-2">
                    {["True", "False"].map((opt) => (
                      <button
                        key={opt}
                        onClick={() =>
                          !ans?.checked &&
                          setAnswers((prev) => ({
                            ...prev,
                            [question.id]: {
                              value: opt,
                              checked: false,
                              isCorrect: false,
                            },
                          }))
                        }
                        disabled={ans?.checked}
                        className={cn(
                          "flex-1 rounded-lg border p-3 text-sm transition-all",
                          ans?.value === opt
                            ? "border-brand-500/50 bg-brand-500/10"
                            : "border-white/10 hover:border-white/20"
                        )}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                )}

                {question.type === "short_answer" && (
                  <input
                    type="text"
                    placeholder="Type your answer…"
                    value={ans?.value || ""}
                    onChange={(e) =>
                      !ans?.checked &&
                      setAnswers((prev) => ({
                        ...prev,
                        [question.id]: {
                          value: e.target.value,
                          checked: false,
                          isCorrect: false,
                        },
                      }))
                    }
                    disabled={ans?.checked}
                    className="w-full rounded-lg border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-zinc-600 focus:border-brand-500/50 focus:outline-none focus:ring-1 focus:ring-brand-500/30"
                  />
                )}

                {!ans?.checked && ans?.value && (
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => handleSubmitAnswer(question)}
                  >
                    <Send className="h-3.5 w-3.5" />
                    Check Answer
                  </Button>
                )}

                <AnimatePresence>
                  {ans?.checked && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      className="overflow-hidden"
                    >
                      <button
                        onClick={() =>
                          setExpandedId(isExpanded ? null : question.id)
                        }
                        className="flex w-full items-center justify-between text-xs text-zinc-500 hover:text-zinc-300"
                      >
                        {ans.isCorrect ? "Correct" : `Answer: ${question.correctAnswer}`}
                        {isExpanded ? (
                          <ChevronUp className="h-3.5 w-3.5" />
                        ) : (
                          <ChevronDown className="h-3.5 w-3.5" />
                        )}
                      </button>
                      {isExpanded && (
                        <p className="mt-2 text-sm text-zinc-400">{question.explanation}</p>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </CardContent>
            </Card>
          </motion.div>
        );
      })}
    </div>
  );
}
