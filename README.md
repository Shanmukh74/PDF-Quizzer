# AI PDF Quizzer Pro

Turn any PDF into interactive study materials — quizzes, flashcards, summaries, and practice tests — powered by AI.

![Next.js](https://img.shields.io/badge/Next.js-15-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3-38bdf8)

## Features

- **PDF Upload** — Drag-and-drop or browse; supports files up to 10 MB
- **Smart Quizzes** — 8 multiple-choice questions with explanations
- **Flashcards** — 12 flip cards with shuffle and navigation
- **AI Summaries** — Structured overviews, key points, sections, and study tips
- **Practice Tests** — Mixed-format questions (MCQ, true/false, short answer)
- **Premium UI** — Dark theme, glassmorphism, animations, fully responsive

## Getting Started

### Prerequisites

- Node.js 18+
- An [OpenAI API key](https://platform.openai.com/api-keys)

### Installation

```bash
npm install
```

### Environment Setup

Copy the example env file and add your OpenAI key:

```bash
cp .env.example .env.local
```

Edit `.env.local`:

```
OPENAI_API_KEY=sk-your-key-here
OPENAI_MODEL=gpt-4o-mini
```

### Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Production Build

```bash
npm run build
npm start
```

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 15 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS |
| Animation | Framer Motion |
| AI | OpenAI GPT-4o-mini |
| PDF Parsing | pdf-parse |
| Validation | Zod |

## Project Structure

```
src/
├── app/
│   ├── api/generate/    # PDF upload + AI generation endpoint
│   ├── globals.css      # Design tokens & utilities
│   ├── layout.tsx       # Root layout
│   └── page.tsx         # Main app page
├── components/
│   ├── landing/         # Hero & feature cards
│   ├── layout/          # Header
│   ├── processing/      # Loading state
│   ├── upload/          # Drag-and-drop zone
│   ├── workspace/       # Quiz, flashcards, summary, practice
│   └── ui/              # Button, Badge, Card
├── lib/
│   ├── openai.ts        # LLM integration
│   ├── pdf.ts           # PDF text extraction
│   └── utils.ts         # Helpers
└── types/
    └── index.ts         # Shared TypeScript types
```

## API

### `POST /api/generate`

Upload a PDF and receive generated study materials.

**Request:** `multipart/form-data` with `file` field (PDF)

**Response:**

```json
{
  "success": true,
  "document": {
    "fileName": "lecture.pdf",
    "fileSize": 102400,
    "pageCount": 12,
    "textPreview": "...",
    "title": "Document Title"
  },
  "content": {
    "documentTitle": "...",
    "quiz": [...],
    "flashcards": [...],
    "summary": {...},
    "practiceTest": [...]
  }
}
```

### `GET /api/generate`

Health check — returns whether OpenAI is configured.

## License

MIT
