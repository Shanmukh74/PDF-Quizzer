import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-geist-sans",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

export const metadata: Metadata = {
  title: "AI PDF Quizzer Pro — Turn PDFs into Study Materials",
  description:
    "Upload any PDF and instantly generate quizzes, flashcards, summaries, and practice tests powered by AI.",
  keywords: ["PDF quiz", "AI study", "flashcards", "practice test", "education"],
  openGraph: {
    title: "AI PDF Quizzer Pro",
    description: "Transform PDFs into interactive study materials with AI",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${inter.variable} ${spaceGrotesk.variable} font-sans min-h-screen`}
      >
        <div className="fixed inset-0 -z-10 bg-surface">
          <div className="absolute inset-0 bg-mesh-gradient" />
          <div className="absolute inset-0 bg-hero-glow" />
          <div className="absolute inset-0 dot-grid opacity-40" />
        </div>
        {children}
      </body>
    </html>
  );
}
