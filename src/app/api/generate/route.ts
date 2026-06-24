import { NextRequest } from "next/server";
import { extractTextFromPdf } from "@/lib/pdf";
import { generateStudyMaterials, isOpenAIConfigured } from "@/lib/openai";

export const runtime = "nodejs";
export const maxDuration = 180;

type StreamEvent =
  | { type: "step"; id: string; status: "active" | "complete" | "error" }
  | {
      type: "complete";
      document: {
        fileName: string;
        fileSize: number;
        pageCount: number;
        textPreview: string;
        title: string;
      };
      content: unknown;
    }
  | { type: "error"; error: string };

function sseEncode(event: StreamEvent): Uint8Array {
  return new TextEncoder().encode(`data: ${JSON.stringify(event)}\n\n`);
}

export async function POST(request: NextRequest) {
  if (!isOpenAIConfigured()) {
    return new Response(
      JSON.stringify({
        error:
          "API key not configured. Add OPENAI_API_KEY to your .env.local file.",
      }),
      { status: 503, headers: { "Content-Type": "application/json" } }
    );
  }

  const formData = await request.formData();
  const file = formData.get("file") as File | null;

  if (!file) {
    return new Response(JSON.stringify({ error: "No file provided." }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  if (
    file.type !== "application/pdf" &&
    !file.name.toLowerCase().endsWith(".pdf")
  ) {
    return new Response(JSON.stringify({ error: "Only PDF files are supported." }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  if (file.size > 10 * 1024 * 1024) {
    return new Response(
      JSON.stringify({ error: "File size must be under 10 MB." }),
      { status: 400, headers: { "Content-Type": "application/json" } }
    );
  }

  const buffer = Buffer.from(await file.arrayBuffer());

  const stream = new ReadableStream({
    async start(controller) {
      const send = (event: StreamEvent) => {
        controller.enqueue(sseEncode(event));
      };

      try {
        send({ type: "step", id: "upload", status: "complete" });
        send({ type: "step", id: "extract", status: "active" });

        const { text, pageCount, title } = await extractTextFromPdf(buffer);

        if (!text || text.length < 100) {
          send({
            type: "error",
            error:
              "Could not extract enough text from this PDF. It may be scanned/image-based.",
          });
          controller.close();
          return;
        }

        send({ type: "step", id: "extract", status: "complete" });
        send({ type: "step", id: "analyze", status: "complete" });

        const content = await generateStudyMaterials(title, text, (step, status) => {
          send({ type: "step", id: step, status });
        });

        send({
          type: "complete",
          document: {
            fileName: file.name,
            fileSize: file.size,
            pageCount,
            textPreview: text.slice(0, 300),
            title,
          },
          content,
        });
      } catch (error) {
        console.error("Generate API error:", error);
        const message =
          error instanceof Error ? error.message : "An unexpected error occurred.";
        send({ type: "error", error: message });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}

export async function GET() {
  return Response.json({
    status: "ok",
    openaiConfigured: isOpenAIConfigured(),
    baseUrl: process.env.OPENAI_API_BASE_URL || "https://api.llm7.io/v1",
    model: process.env.OPENAI_MODEL || "fast",
    streaming: true,
  });
}
