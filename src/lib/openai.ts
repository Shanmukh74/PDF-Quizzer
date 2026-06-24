import OpenAI from "openai";
import { z } from "zod";
import {
  GeneratedContentSchema,
  QuizQuestionSchema,
  FlashcardSchema,
  PracticeTestQuestionSchema,
  SummarySchema,
  type GeneratedContent,
} from "@/types";

const MODEL = process.env.OPENAI_MODEL || "fast";
const BASE_URL =
  process.env.OPENAI_API_BASE_URL || "https://api.llm7.io/v1";
const MAX_LLM_INPUT_CHARS = Number(process.env.MAX_LLM_INPUT_CHARS) || 4000;
const LLM_TIMEOUT_MS = Number(process.env.LLM_TIMEOUT_MS) || 90_000;
const USE_JSON_MODE = process.env.OPENAI_USE_JSON_MODE === "true";

export type GenerationStep = "summary" | "quiz" | "flashcards" | "practice";
export type ProgressCallback = (
  step: GenerationStep,
  status: "active" | "complete" | "error"
) => void;

function getClient(): OpenAI {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error(
      "OPENAI_API_KEY is not configured. Add it to your .env.local file."
    );
  }
  return new OpenAI({
    apiKey,
    baseURL: BASE_URL,
    timeout: LLM_TIMEOUT_MS,
    maxRetries: 1,
  });
}

const SYSTEM_PROMPT = `You are an expert educational content creator. Base ALL content strictly on the provided document text. Return ONLY valid raw JSON — no markdown fences, no extra text.`;

function docContext(documentTitle: string, text: string): string {
  return `Document: "${documentTitle}"\n\nText:\n"""\n${text}\n"""`;
}

function truncateForLlm(text: string): string {
  if (text.length <= MAX_LLM_INPUT_CHARS) return text;
  return text.slice(0, MAX_LLM_INPUT_CHARS).trim() + "…";
}

function parseJsonResponse(content: string): unknown {
  const trimmed = content.trim();

  try {
    return JSON.parse(trimmed);
  } catch {
    const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
    if (fenced?.[1]) return JSON.parse(fenced[1].trim());

    const start = trimmed.indexOf("{");
    const end = trimmed.lastIndexOf("}");
    if (start !== -1 && end > start) {
      return JSON.parse(trimmed.slice(start, end + 1));
    }

    const arrStart = trimmed.indexOf("[");
    const arrEnd = trimmed.lastIndexOf("]");
    if (arrStart !== -1 && arrEnd > arrStart) {
      return JSON.parse(trimmed.slice(arrStart, arrEnd + 1));
    }

    throw new Error("Failed to parse AI response as JSON.");
  }
}

async function callLlm<T>(
  userPrompt: string,
  schema: z.ZodType<T>,
  maxTokens = 1200
): Promise<T> {
  const client = getClient();

  const requestBody: OpenAI.Chat.Completions.ChatCompletionCreateParamsNonStreaming = {
    model: MODEL,
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: userPrompt },
    ],
    temperature: 0.4,
    max_tokens: maxTokens,
  };

  if (USE_JSON_MODE) {
    requestBody.response_format = { type: "json_object" };
  }

  let response;
  try {
    response = await client.chat.completions.create(requestBody);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "AI request failed.";
    if (message.includes("400")) {
      throw new Error(`LLM rejected the request: ${message}`);
    }
    if (message.includes("524") || message.includes("timeout")) {
      throw new Error(
        "AI request timed out. Try a shorter PDF or set OPENAI_MODEL=fast."
      );
    }
    throw error;
  }

  const content = response.choices[0]?.message?.content;
  if (!content) throw new Error("No response from AI model.");

  const parsed = parseJsonResponse(content);
  const result = schema.safeParse(parsed);
  if (!result.success) {
    throw new Error(
      `Invalid AI format: ${result.error.errors.map((e) => e.message).join(", ")}`
    );
  }
  return result.data;
}

const QuizArraySchema = z.array(QuizQuestionSchema).min(4).max(8);
const FlashcardArraySchema = z.array(FlashcardSchema).min(4).max(10);
const PracticeArraySchema = z.array(PracticeTestQuestionSchema).min(4).max(8);

async function generateSummaryPart(ctx: string) {
  return callLlm(
    `${ctx}\n\nReturn JSON: {"title":"string","overview":"2 sentences","keyPoints":["4 points"],"sections":[{"heading":"string","content":"string"}],"studyTips":["3 tips"]}\nGenerate 3 sections, 4 key points, 3 study tips.`,
    SummarySchema,
    1000
  );
}

async function generateQuizPart(ctx: string) {
  return callLlm(
    `${ctx}\n\nReturn JSON array of exactly 5 quiz items: [{"id":1,"question":"string","options":["A","B","C","D"],"correctIndex":0,"explanation":"string"}]`,
    QuizArraySchema,
    1200
  );
}

async function generateFlashcardsPart(ctx: string) {
  return callLlm(
    `${ctx}\n\nReturn JSON array of exactly 6 flashcards: [{"id":1,"front":"term","back":"definition","category":"topic"}]`,
    FlashcardArraySchema,
    1000
  );
}

async function generatePracticePart(ctx: string) {
  return callLlm(
    `${ctx}\n\nReturn JSON array of exactly 5 practice questions mixing multiple_choice, true_false, short_answer: [{"id":1,"question":"string","type":"multiple_choice","options":["A","B","C","D"],"correctAnswer":"string","explanation":"string","points":1}]`,
    PracticeArraySchema,
    1200
  );
}

export async function generateStudyMaterials(
  documentTitle: string,
  text: string,
  onProgress?: ProgressCallback
): Promise<GeneratedContent> {
  const llmText = truncateForLlm(text);
  const ctx = docContext(documentTitle, llmText);

  const tasks: { step: GenerationStep; run: () => Promise<unknown> }[] = [
    { step: "summary", run: () => generateSummaryPart(ctx) },
    { step: "quiz", run: () => generateQuizPart(ctx) },
    { step: "flashcards", run: () => generateFlashcardsPart(ctx) },
    { step: "practice", run: () => generatePracticePart(ctx) },
  ];

  for (const { step } of tasks) {
    onProgress?.(step, "active");
  }

  const results = await Promise.all(
    tasks.map(async ({ step, run }) => {
      try {
        const result = await run();
        onProgress?.(step, "complete");
        return { step, result };
      } catch (error) {
        onProgress?.(step, "error");
        throw error;
      }
    })
  );

  const summary = results.find((r) => r.step === "summary")!.result as z.infer<
    typeof SummarySchema
  >;
  const quiz = results.find((r) => r.step === "quiz")!.result as z.infer<
    typeof QuizArraySchema
  >;
  const flashcards = results.find((r) => r.step === "flashcards")!
    .result as z.infer<typeof FlashcardArraySchema>;
  const practiceTest = results.find((r) => r.step === "practice")!
    .result as z.infer<typeof PracticeArraySchema>;

  const content: GeneratedContent = {
    documentTitle,
    summary,
    quiz,
    flashcards,
    practiceTest,
  };

  const validated = GeneratedContentSchema.safeParse(content);
  if (!validated.success) {
    throw new Error(
      `Combined result invalid: ${validated.error.errors.map((e) => e.message).join(", ")}`
    );
  }

  return validated.data;
}

export function isOpenAIConfigured(): boolean {
  return Boolean(process.env.OPENAI_API_KEY);
}
