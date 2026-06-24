"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight, RotateCcw, Shuffle } from "lucide-react";
import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import type { Flashcard } from "@/types";

interface FlashcardsPanelProps {
  cards: Flashcard[];
}

export function FlashcardsPanel({ cards }: FlashcardsPanelProps) {
  const [deck, setDeck] = useState(cards);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  const card = deck[currentIndex];

  const handleNext = () => {
    setIsFlipped(false);
    setTimeout(() => {
      setCurrentIndex((i) => (i + 1) % deck.length);
    }, 150);
  };

  const handlePrev = () => {
    setIsFlipped(false);
    setTimeout(() => {
      setCurrentIndex((i) => (i - 1 + deck.length) % deck.length);
    }, 150);
  };

  const handleShuffle = () => {
    setIsFlipped(false);
    const shuffled = [...deck].sort(() => Math.random() - 0.5);
    setDeck(shuffled);
    setCurrentIndex(0);
  };

  const handleReset = () => {
    setIsFlipped(false);
    setDeck(cards);
    setCurrentIndex(0);
  };

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div className="flex items-center justify-between">
        <Badge variant="brand">
          Card {currentIndex + 1} of {deck.length}
        </Badge>
        {card.category && (
          <Badge variant="default">{card.category}</Badge>
        )}
      </div>

      <div
        className="perspective-1000 cursor-pointer"
        onClick={() => setIsFlipped(!isFlipped)}
        style={{ perspective: "1000px" }}
      >
        <motion.div
          animate={{ rotateY: isFlipped ? 180 : 0 }}
          transition={{ duration: 0.5, type: "spring", stiffness: 200 }}
          style={{ transformStyle: "preserve-3d" }}
          className="relative h-64 sm:h-72"
        >
          <Card
            className={cn(
              "absolute inset-0 flex items-center justify-center p-8 backface-hidden",
              "bg-gradient-to-br from-brand-500/10 to-violet-500/10"
            )}
            style={{ backfaceVisibility: "hidden" }}
          >
            <div className="text-center">
              <p className="mb-2 text-xs uppercase tracking-wider text-zinc-500">
                Question
              </p>
              <p className="text-lg font-medium leading-relaxed text-white sm:text-xl">
                {card.front}
              </p>
              <p className="mt-6 text-xs text-zinc-600">Click to flip</p>
            </div>
          </Card>

          <Card
            className={cn(
              "absolute inset-0 flex items-center justify-center p-8",
              "bg-gradient-to-br from-emerald-500/10 to-teal-500/10"
            )}
            style={{
              backfaceVisibility: "hidden",
              transform: "rotateY(180deg)",
            }}
          >
            <div className="text-center">
              <p className="mb-2 text-xs uppercase tracking-wider text-emerald-500/70">
                Answer
              </p>
              <p className="text-lg leading-relaxed text-zinc-200 sm:text-xl">
                {card.back}
              </p>
            </div>
          </Card>
        </motion.div>
      </div>

      <div className="flex items-center justify-center gap-2">
        {[...Array(Math.min(deck.length, 12))].map((_, i) => (
          <button
            key={i}
            onClick={() => {
              setIsFlipped(false);
              setCurrentIndex(i);
            }}
            className={cn(
              "h-1.5 rounded-full transition-all",
              i === currentIndex
                ? "w-6 bg-brand-400"
                : "w-1.5 bg-white/20 hover:bg-white/40"
            )}
          />
        ))}
      </div>

      <div className="flex items-center justify-between gap-3">
        <Button variant="ghost" onClick={handlePrev}>
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <div className="flex gap-2">
          <Button variant="secondary" size="sm" onClick={handleShuffle}>
            <Shuffle className="h-4 w-4" />
            Shuffle
          </Button>
          <Button variant="secondary" size="sm" onClick={handleReset}>
            <RotateCcw className="h-4 w-4" />
            Reset
          </Button>
        </div>
        <Button variant="ghost" onClick={handleNext}>
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
