"use client";

import { useCallback, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Upload, FileText, X, Loader2, AlertCircle } from "lucide-react";
import { cn, formatFileSize, validatePdfFile } from "@/lib/utils";
import { Button } from "@/components/ui/Button";

interface UploadZoneProps {
  onFileSelect: (file: File) => void;
  isLoading: boolean;
  error: string | null;
}

export function UploadZone({ onFileSelect, isLoading, error }: UploadZoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);

  const handleFile = useCallback(
    (file: File) => {
      const validationError = validatePdfFile(file);
      if (validationError) {
        setLocalError(validationError);
        return;
      }
      setLocalError(null);
      setSelectedFile(file);
    },
    []
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const displayError = localError || error;

  return (
    <div className="space-y-4">
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        className={cn(
          "relative overflow-hidden rounded-2xl border-2 border-dashed transition-all duration-300",
          isDragging
            ? "border-brand-400 bg-brand-500/10 scale-[1.02]"
            : "border-white/15 bg-surface-raised/60 hover:border-white/25",
          selectedFile && !isLoading && "border-brand-500/40"
        )}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-brand-500/5 via-transparent to-violet-500/5" />

        <div className="relative p-8 sm:p-10">
          <AnimatePresence mode="wait">
            {selectedFile && !isLoading ? (
              <motion.div
                key="file-selected"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="flex flex-col items-center gap-4 text-center"
              >
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500/20 to-violet-500/20 ring-1 ring-brand-500/30">
                  <FileText className="h-8 w-8 text-brand-400" />
                </div>
                <div>
                  <p className="font-medium text-white">{selectedFile.name}</p>
                  <p className="mt-1 text-sm text-zinc-500">
                    {formatFileSize(selectedFile.size)}
                  </p>
                </div>
                <div className="flex gap-3">
                  <Button
                    onClick={() => onFileSelect(selectedFile)}
                    size="lg"
                    className="min-w-[180px]"
                  >
                    <SparklesIcon />
                    Generate Study Materials
                  </Button>
                  <Button
                    variant="ghost"
                    size="lg"
                    onClick={() => setSelectedFile(null)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </motion.div>
            ) : isLoading ? (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col items-center gap-4 py-4 text-center"
              >
                <div className="relative">
                  <div className="h-16 w-16 rounded-2xl bg-brand-500/20 animate-pulse" />
                  <Loader2 className="absolute inset-0 m-auto h-8 w-8 animate-spin text-brand-400" />
                </div>
                <div>
                  <p className="font-medium text-white">Analyzing your PDF…</p>
                  <p className="mt-1 text-sm text-zinc-500">
                    Generating quizzes, flashcards & more
                  </p>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="upload"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center gap-5 text-center"
              >
                <motion.div
                  animate={{ y: [0, -6, 0] }}
                  transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                  className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-violet-600 shadow-glow"
                >
                  <Upload className="h-7 w-7 text-white" />
                </motion.div>

                <div>
                  <p className="text-lg font-medium text-white">
                    Drop your PDF here
                  </p>
                  <p className="mt-1.5 text-sm text-zinc-500">
                    or click to browse · PDF up to 10 MB
                  </p>
                </div>

                <label className="cursor-pointer">
                  <input
                    type="file"
                    accept=".pdf,application/pdf"
                    onChange={handleInputChange}
                    className="hidden"
                  />
                  <span className="inline-flex h-11 items-center rounded-xl border border-white/20 bg-white/5 px-6 text-sm font-medium text-white transition-colors hover:bg-white/10">
                    Choose file
                  </span>
                </label>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <AnimatePresence>
        {displayError && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300"
          >
            <AlertCircle className="h-4 w-4 shrink-0" />
            {displayError}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function SparklesIcon() {
  return (
    <svg
      className="h-4 w-4"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path d="M12 3l1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5L12 3z" />
      <path d="M19 13l1 3 3 1-3 1-1 3-1-3-3-1 3-1 1-3z" />
    </svg>
  );
}
