import { z } from "zod";

export const QuizQuestionSchema = z.object({
  id: z.number(),
  question: z.string(),
  options: z.array(z.string()).length(4),
  correctIndex: z.number().min(0).max(3),
  explanation: z.string(),
});

export const FlashcardSchema = z.object({
  id: z.number(),
  front: z.string(),
  back: z.string(),
  category: z.string().optional(),
});

export const PracticeTestQuestionSchema = z.object({
  id: z.number(),
  question: z.string(),
  type: z.enum(["multiple_choice", "short_answer", "true_false"]),
  options: z.array(z.string()).optional(),
  correctAnswer: z.string(),
  explanation: z.string(),
  points: z.number().default(1),
});

export const SummarySchema = z.object({
  title: z.string(),
  overview: z.string(),
  keyPoints: z.array(z.string()),
  sections: z.array(
    z.object({
      heading: z.string(),
      content: z.string(),
    })
  ),
  studyTips: z.array(z.string()),
});

export const GeneratedContentSchema = z.object({
  documentTitle: z.string(),
  quiz: z.array(QuizQuestionSchema),
  flashcards: z.array(FlashcardSchema),
  summary: SummarySchema,
  practiceTest: z.array(PracticeTestQuestionSchema),
});

export type QuizQuestion = z.infer<typeof QuizQuestionSchema>;
export type Flashcard = z.infer<typeof FlashcardSchema>;
export type PracticeTestQuestion = z.infer<typeof PracticeTestQuestionSchema>;
export type Summary = z.infer<typeof SummarySchema>;
export type GeneratedContent = z.infer<typeof GeneratedContentSchema>;

export type AppView = "upload" | "processing" | "workspace";
export type WorkspaceTab = "summary" | "quiz" | "flashcards" | "practice";

export interface UploadedDocument {
  fileName: string;
  fileSize: number;
  pageCount: number;
  textPreview: string;
}

export interface ProcessingStep {
  id: string;
  label: string;
  status: "pending" | "active" | "complete" | "error";
}
