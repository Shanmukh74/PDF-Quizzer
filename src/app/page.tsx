"use client";

import { useCallback, useState } from "react";
import { Header } from "@/components/layout/Header";
import { HeroSection } from "@/components/landing/HeroSection";
import { ProcessingView } from "@/components/processing/ProcessingView";
import { Workspace } from "@/components/workspace/Workspace";
import type {
  AppView,
  WorkspaceTab,
  UploadedDocument,
  GeneratedContent,
  ProcessingStep,
} from "@/types";

const INITIAL_STEPS: ProcessingStep[] = [
  { id: "upload", label: "Uploading PDF", status: "pending" },
  { id: "extract", label: "Extracting text content", status: "pending" },
  { id: "analyze", label: "Analyzing document structure", status: "pending" },
  { id: "summary", label: "Writing summary", status: "pending" },
  { id: "quiz", label: "Generating quiz questions", status: "pending" },
  { id: "flashcards", label: "Creating flashcards", status: "pending" },
  { id: "practice", label: "Building practice test", status: "pending" },
];

const CLIENT_TIMEOUT_MS = 180_000;

export default function HomePage() {
  const [view, setView] = useState<AppView>("upload");
  const [activeTab, setActiveTab] = useState<WorkspaceTab>("summary");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fileName, setFileName] = useState("");
  const [steps, setSteps] = useState<ProcessingStep[]>(INITIAL_STEPS);
  const [document, setDocument] = useState<UploadedDocument | null>(null);
  const [content, setContent] = useState<GeneratedContent | null>(null);

  const updateStep = useCallback(
    (stepId: string, status: ProcessingStep["status"]) => {
      setSteps((prev) =>
        prev.map((s) => (s.id === stepId ? { ...s, status } : s))
      );
    },
    []
  );

  const handleFileSelect = useCallback(
    async (file: File) => {
      setError(null);
      setIsLoading(true);
      setFileName(file.name);
      setView("processing");
      setSteps(INITIAL_STEPS.map((s) => ({ ...s, status: "pending" as const })));
      updateStep("upload", "active");

      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), CLIENT_TIMEOUT_MS);

      try {
        const formData = new FormData();
        formData.append("file", file);

        const response = await fetch("/api/generate", {
          method: "POST",
          body: formData,
          signal: controller.signal,
        });

        if (!response.ok && response.headers.get("content-type")?.includes("json")) {
          const err = await response.json();
          throw new Error(err.error || `Server error (${response.status})`);
        }

        if (!response.body) {
          throw new Error("No response stream from server.");
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const parts = buffer.split("\n\n");
          buffer = parts.pop() || "";

          for (const part of parts) {
            const line = part.trim();
            if (!line.startsWith("data: ")) continue;

            const event = JSON.parse(line.slice(6)) as {
              type: string;
              id?: string;
              status?: ProcessingStep["status"];
              error?: string;
              document?: UploadedDocument;
              content?: GeneratedContent;
            };

            if (event.type === "step" && event.id && event.status) {
              updateStep(event.id, event.status);
            }

            if (event.type === "error") {
              throw new Error(event.error || "Generation failed.");
            }

            if (event.type === "complete") {
              if (!event.document || !event.content) {
                throw new Error("Server returned an incomplete response.");
              }
              setSteps((prev) =>
                prev.map((s) => ({ ...s, status: "complete" as const }))
              );
              setDocument(event.document);
              setContent(event.content);
              setView("workspace");
              setActiveTab("summary");
            }
          }
        }
      } catch (err) {
        const message =
          err instanceof Error
            ? err.name === "AbortError"
              ? "Request timed out after 3 minutes. Try a shorter PDF or set OPENAI_MODEL=fast."
              : err.message
            : "Something went wrong.";
        setError(message);
        setSteps((prev) =>
          prev.map((s) =>
            s.status === "active" ? { ...s, status: "error" as const } : s
          )
        );
        setView("upload");
      } finally {
        clearTimeout(timeout);
        setIsLoading(false);
      }
    },
    [updateStep]
  );

  const handleReset = useCallback(() => {
    setView("upload");
    setDocument(null);
    setContent(null);
    setError(null);
    setSteps(INITIAL_STEPS);
    setActiveTab("summary");
  }, []);

  return (
    <main className="min-h-screen">
      <Header />

      {view === "upload" && (
        <HeroSection
          onFileSelect={handleFileSelect}
          isLoading={isLoading}
          error={error}
        />
      )}

      {view === "processing" && (
        <ProcessingView steps={steps} fileName={fileName} />
      )}

      {view === "workspace" && document && content && (
        <Workspace
          document={document}
          content={content}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          onReset={handleReset}
        />
      )}

      <footer className="border-t border-white/5 py-8 text-center text-xs text-zinc-600">
        <p>AI PDF Quizzer Pro · Built for smarter studying</p>
      </footer>
    </main>
  );
}
