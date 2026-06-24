import pdf from "pdf-parse";

const MAX_TEXT_LENGTH = 120_000;

export interface PdfExtractionResult {
  text: string;
  pageCount: number;
  title: string;
}

export async function extractTextFromPdf(
  buffer: Buffer
): Promise<PdfExtractionResult> {
  const data = await pdf(buffer);

  let text = data.text.replace(/\s+/g, " ").trim();

  if (text.length > MAX_TEXT_LENGTH) {
    text = text.slice(0, MAX_TEXT_LENGTH);
  }

  const title =
    data.info?.Title?.trim() ||
    extractTitleFromText(text) ||
    "Untitled Document";

  return {
    text,
    pageCount: data.numpages,
    title,
  };
}

function extractTitleFromText(text: string): string | null {
  const firstLine = text.split(/[.\n]/)[0]?.trim();
  if (firstLine && firstLine.length > 3 && firstLine.length < 120) {
    return firstLine;
  }
  return null;
}

