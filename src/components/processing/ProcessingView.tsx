"use client";

import { motion } from "framer-motion";
import { CheckCircle2, Loader2, Circle } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ProcessingStep } from "@/types";

interface ProcessingViewProps {
  steps: ProcessingStep[];
  fileName: string;
}

export function ProcessingView({ steps, fileName }: ProcessingViewProps) {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center px-4 py-16">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full space-y-8"
      >
        <div className="text-center">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
            className="mx-auto mb-6 h-20 w-20 rounded-full bg-gradient-to-br from-brand-500/30 to-violet-500/30 p-[2px]"
          >
            <div className="flex h-full w-full items-center justify-center rounded-full bg-surface-raised">
              <Loader2 className="h-8 w-8 animate-spin text-brand-400" />
            </div>
          </motion.div>
          <h2 className="font-display text-2xl font-bold text-white">
            Creating your study materials
          </h2>
          <p className="mt-2 truncate text-sm text-zinc-500">{fileName}</p>
        </div>

        <div className="space-y-3 rounded-2xl border border-white/10 bg-surface-raised/80 p-6">
          {steps.map((step, i) => (
            <motion.div
              key={step.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
              className="flex items-center gap-3"
            >
              <StepIcon status={step.status} />
              <span
                className={cn(
                  "text-sm transition-colors",
                  step.status === "complete" && "text-emerald-400",
                  step.status === "active" && "text-white font-medium",
                  step.status === "pending" && "text-zinc-600",
                  step.status === "error" && "text-rose-400"
                )}
              >
                {step.label}
              </span>
              {step.status === "active" && (
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: "100%" }}
                  className="ml-auto h-1 max-w-[80px] overflow-hidden rounded-full bg-white/10"
                >
                  <motion.div
                    animate={{ x: ["-100%", "100%"] }}
                    transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
                    className="h-full w-1/2 bg-gradient-to-r from-transparent via-brand-400 to-transparent"
                  />
                </motion.div>
              )}
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}

function StepIcon({ status }: { status: ProcessingStep["status"] }) {
  if (status === "complete") {
    return <CheckCircle2 className="h-5 w-5 text-emerald-400" />;
  }
  if (status === "active") {
    return <Loader2 className="h-5 w-5 animate-spin text-brand-400" />;
  }
  if (status === "error") {
    return <Circle className="h-5 w-5 text-rose-400" />;
  }
  return <Circle className="h-5 w-5 text-zinc-700" />;
}
