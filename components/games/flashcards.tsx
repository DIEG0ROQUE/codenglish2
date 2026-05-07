"use client"

import { useState, useEffect } from "react"
import { ChevronLeft, ChevronRight, Trophy, Zap, RotateCcw, CheckCircle2, XCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { cn } from "@/lib/utils"
import type { Term } from "@/lib/terms-data"

interface FlashcardsGameProps {
  terms: Term[]
  subjectId: string
  levelId: number
  levelName: string
  onComplete: (xp: number, learnedTerms: string[], correct: number, total: number) => void
  onBack: () => void
}

export function FlashcardsGame({ terms, levelName, onComplete, onBack }: FlashcardsGameProps) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isFlipped, setIsFlipped] = useState(false)
  const [knownTerms, setKnownTerms] = useState<string[]>([])
  const [reviewTerms, setReviewTerms] = useState<string[]>([])
  const [gameComplete, setGameComplete] = useState(false)

  const currentTerm = terms[currentIndex]
  const progress = ((currentIndex + 1) / terms.length) * 100

  const handleFlip = () => {
    setIsFlipped(!isFlipped)
  }

  const handleKnown = () => {
    if (!knownTerms.includes(currentTerm.id)) {
      setKnownTerms((prev) => [...prev, currentTerm.id])
    }
    goToNext()
  }

  const handleReview = () => {
    if (!reviewTerms.includes(currentTerm.id)) {
      setReviewTerms((prev) => [...prev, currentTerm.id])
    }
    goToNext()
  }

  const goToNext = () => {
    setIsFlipped(false)
    if (currentIndex < terms.length - 1) {
      setCurrentIndex(currentIndex + 1)
    } else {
      // Game complete
      setGameComplete(true)
      const xp = 10 + knownTerms.length * 2
      onComplete(xp, knownTerms, knownTerms.length, terms.length)
    }
  }

  const goToPrevious = () => {
    if (currentIndex > 0) {
      setIsFlipped(false)
      setCurrentIndex(currentIndex - 1)
    }
  }

  const resetGame = () => {
    setCurrentIndex(0)
    setIsFlipped(false)
    setKnownTerms([])
    setReviewTerms([])
    setGameComplete(false)
  }

  return (
    <div className="min-h-screen bg-[#0a0a0f] p-4 lg:p-8">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
            <span>Volver</span>
          </button>
          <div className="text-right">
            <p className="text-sm text-slate-400">{levelName}</p>
            <p className="text-white font-medium">{currentIndex + 1} / {terms.length}</p>
          </div>
        </div>

        {/* Progress */}
        <div className="mb-8">
          <Progress value={progress} className="h-2 bg-slate-800" />
          <div className="flex justify-between mt-2 text-xs text-slate-500">
            <span>{knownTerms.length} conocidos</span>
            <span>{reviewTerms.length} para repasar</span>
          </div>
        </div>

        {/* Flashcard */}
        {!gameComplete && (
          <>
            <div
              className="relative h-64 sm:h-80 cursor-pointer perspective-1000 mb-6"
              onClick={handleFlip}
            >
              <div
                className={cn(
                  "absolute inset-0 transition-transform duration-500",
                  "transform-style-preserve-3d"
                )}
                style={{
                  transformStyle: "preserve-3d",
                  transform: isFlipped ? "rotateY(180deg)" : "rotateY(0deg)",
                }}
              >
                {/* Front */}
                <Card
                  className="absolute inset-0 glass border-white/10"
                  style={{ backfaceVisibility: "hidden" }}
                >
                  <CardContent className="flex flex-col items-center justify-center h-full p-6">
                    <p className="text-sm text-cyan-400 mb-2">Término en Inglés</p>
                    <h2 className="text-3xl sm:text-4xl font-bold text-white text-center">
                      {currentTerm.english}
                    </h2>
                    <p className="text-sm text-slate-500 mt-4">Toca para ver la traducción</p>
                  </CardContent>
                </Card>

                {/* Back */}
                <Card
                  className="absolute inset-0 glass border-white/10"
                  style={{
                    backfaceVisibility: "hidden",
                    transform: "rotateY(180deg)",
                  }}
                >
                  <CardContent className="flex flex-col items-center justify-center h-full p-6">
                    <p className="text-sm text-emerald-400 mb-2">Traducción</p>
                    <h2 className="text-3xl sm:text-4xl font-bold text-white text-center mb-4">
                      {currentTerm.spanish}
                    </h2>
                    <p className="text-sm text-slate-400 text-center max-w-md">
                      {currentTerm.definition}
                    </p>
                  </CardContent>
                </Card>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={goToPrevious}
                disabled={currentIndex === 0}
                className="border-slate-600 text-slate-300 hover:bg-slate-800"
              >
                <ChevronLeft className="w-4 h-4 mr-1" />
                Anterior
              </Button>
              
              <Button
                onClick={handleReview}
                className="flex-1 bg-amber-500/20 hover:bg-amber-500/30 text-amber-400 border border-amber-500/30"
              >
                <XCircle className="w-4 h-4 mr-2" />
                Repasar
              </Button>
              
              <Button
                onClick={handleKnown}
                className="flex-1 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 border border-emerald-500/30"
              >
                <CheckCircle2 className="w-4 h-4 mr-2" />
                Lo Sé
              </Button>
            </div>

            {/* Keyboard hint */}
            <p className="text-center text-xs text-slate-500 mt-4">
              Toca la tarjeta para voltearla
            </p>
          </>
        )}

        {/* Game Complete */}
        {gameComplete && (
          <Card className="glass border-white/10">
            <CardContent className="p-6 text-center">
              <div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-br from-cyan-500/20 to-emerald-500/20 flex items-center justify-center mb-4">
                <Trophy className="w-10 h-10 text-cyan-400" />
              </div>
              <h2 className="text-2xl font-bold text-white mb-2">¡Bien Hecho!</h2>
              <p className="text-slate-400 mb-4">Completaste todas las tarjetas</p>
              
              <div className="flex justify-center gap-6 mb-6">
                <div className="text-center">
                  <div className="flex items-center justify-center gap-1 text-emerald-400">
                    <CheckCircle2 className="w-5 h-5" />
                    <span className="text-2xl font-bold">{knownTerms.length}</span>
                  </div>
                  <p className="text-xs text-slate-500">Conocidos</p>
                </div>
                <div className="text-center">
                  <div className="flex items-center justify-center gap-1 text-amber-400">
                    <XCircle className="w-5 h-5" />
                    <span className="text-2xl font-bold">{reviewTerms.length}</span>
                  </div>
                  <p className="text-xs text-slate-500">Para Repasar</p>
                </div>
                <div className="text-center">
                  <div className="flex items-center justify-center gap-1 text-cyan-400">
                    <Zap className="w-5 h-5" />
                    <span className="text-2xl font-bold">{10 + knownTerms.length * 2}</span>
                  </div>
                  <p className="text-xs text-slate-500">XP Ganados</p>
                </div>
              </div>

              <div className="flex gap-3">
                <Button
                  variant="outline"
                  onClick={resetGame}
                  className="flex-1 border-slate-600 text-slate-300 hover:bg-slate-800"
                >
                  <RotateCcw className="w-4 h-4 mr-2" />
                  Repetir
                </Button>
                <Button
                  onClick={onBack}
                  className="flex-1 bg-gradient-to-r from-cyan-500 to-emerald-500"
                >
                  Continuar
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
