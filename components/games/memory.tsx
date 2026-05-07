"use client"

import { useState, useEffect } from "react"
import { ChevronLeft, Trophy, Zap, Clock, RotateCcw, Brain } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import type { Term } from "@/lib/terms-data"

interface MemoryGameProps {
  terms: Term[]
  subjectId: string
  levelId: number
  levelName: string
  onComplete: (xp: number, learnedTerms: string[], correct: number, total: number) => void
  onBack: () => void
}

interface MemoryCard {
  id: string
  termId: string
  content: string
  type: "english" | "spanish"
  isFlipped: boolean
  isMatched: boolean
}

function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }
  return shuffled
}

export function MemoryGame({ terms, levelName, onComplete, onBack }: MemoryGameProps) {
  // Use first 6 terms for the memory game (12 cards total)
  const gameTerms = terms.slice(0, 6)
  
  const createCards = (): MemoryCard[] => {
    const cards: MemoryCard[] = []
    gameTerms.forEach((term) => {
      cards.push({
        id: `${term.id}-en`,
        termId: term.id,
        content: term.english,
        type: "english",
        isFlipped: false,
        isMatched: false,
      })
      cards.push({
        id: `${term.id}-es`,
        termId: term.id,
        content: term.spanish,
        type: "spanish",
        isFlipped: false,
        isMatched: false,
      })
    })
    return shuffleArray(cards)
  }

  const [cards, setCards] = useState<MemoryCard[]>(createCards)
  const [flippedCards, setFlippedCards] = useState<string[]>([])
  const [moves, setMoves] = useState(0)
  const [matchedPairs, setMatchedPairs] = useState(0)
  const [timeElapsed, setTimeElapsed] = useState(0)
  const [gameComplete, setGameComplete] = useState(false)
  const [isChecking, setIsChecking] = useState(false)

  useEffect(() => {
    if (gameComplete) return
    const timer = setInterval(() => setTimeElapsed((t) => t + 1), 1000)
    return () => clearInterval(timer)
  }, [gameComplete])

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, "0")}`
  }

  const handleCardClick = (cardId: string) => {
    if (isChecking || flippedCards.length >= 2 || gameComplete) return
    
    const card = cards.find((c) => c.id === cardId)
    if (!card || card.isFlipped || card.isMatched) return

    // Flip the card
    setCards((prev) =>
      prev.map((c) => (c.id === cardId ? { ...c, isFlipped: true } : c))
    )
    
    const newFlippedCards = [...flippedCards, cardId]
    setFlippedCards(newFlippedCards)

    if (newFlippedCards.length === 2) {
      setMoves((m) => m + 1)
      setIsChecking(true)
      
      const [firstId, secondId] = newFlippedCards
      const firstCard = cards.find((c) => c.id === firstId)
      const secondCard = cards.find((c) => c.id === secondId)

      if (firstCard && secondCard && firstCard.termId === secondCard.termId) {
        // Match found!
        setTimeout(() => {
          setCards((prev) =>
            prev.map((c) =>
              c.termId === firstCard.termId ? { ...c, isMatched: true } : c
            )
          )
          setMatchedPairs((p) => p + 1)
          setFlippedCards([])
          setIsChecking(false)

          // Check if game is complete
          if (matchedPairs + 1 === gameTerms.length) {
            setGameComplete(true)
            const xp = 25 + Math.max(0, 30 - moves) + Math.max(0, 60 - timeElapsed)
            const learnedIds = gameTerms.map((t) => t.id)
            onComplete(xp, learnedIds, gameTerms.length, gameTerms.length)
          }
        }, 500)
      } else {
        // No match - flip back
        setTimeout(() => {
          setCards((prev) =>
            prev.map((c) =>
              newFlippedCards.includes(c.id) ? { ...c, isFlipped: false } : c
            )
          )
          setFlippedCards([])
          setIsChecking(false)
        }, 1000)
      }
    }
  }

  const resetGame = () => {
    setCards(createCards())
    setFlippedCards([])
    setMoves(0)
    setMatchedPairs(0)
    setTimeElapsed(0)
    setGameComplete(false)
    setIsChecking(false)
  }

  return (
    <div className="min-h-screen bg-[#0a0a0f] p-4 lg:p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
            <span>Volver</span>
          </button>
          <div className="flex items-center gap-4">
            <div className="glass rounded-lg px-3 py-2 flex items-center gap-2">
              <Brain className="w-4 h-4 text-purple-400" />
              <span className="text-white font-mono">{moves}</span>
            </div>
            <div className="glass rounded-lg px-3 py-2 flex items-center gap-2">
              <Clock className="w-4 h-4 text-cyan-400" />
              <span className="text-white font-mono">{formatTime(timeElapsed)}</span>
            </div>
          </div>
        </div>

        {/* Title */}
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-white mb-1">Memorama</h1>
          <p className="text-slate-400">{levelName} - Encuentra los pares</p>
          <p className="text-sm text-slate-500 mt-1">
            {matchedPairs} de {gameTerms.length} pares encontrados
          </p>
        </div>

        {/* Cards Grid */}
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 max-w-2xl mx-auto">
          {cards.map((card) => (
            <div
              key={card.id}
              className={cn(
                "aspect-square cursor-pointer perspective-1000",
                card.isMatched && "pointer-events-none"
              )}
              onClick={() => handleCardClick(card.id)}
            >
              <div
                className={cn(
                  "relative w-full h-full transition-transform duration-500 transform-style-preserve-3d",
                  (card.isFlipped || card.isMatched) && "rotate-y-180"
                )}
                style={{
                  transformStyle: "preserve-3d",
                  transform: card.isFlipped || card.isMatched ? "rotateY(180deg)" : "rotateY(0deg)",
                }}
              >
                {/* Card Back */}
                <div
                  className={cn(
                    "absolute inset-0 rounded-xl flex items-center justify-center",
                    "bg-gradient-to-br from-purple-500/20 to-cyan-500/20 border border-white/10",
                    "hover:border-white/30 transition-colors backface-hidden"
                  )}
                  style={{ backfaceVisibility: "hidden" }}
                >
                  <div className="w-10 h-10 rounded-full bg-purple-500/30 flex items-center justify-center">
                    <span className="text-2xl font-bold text-purple-400">?</span>
                  </div>
                </div>

                {/* Card Front */}
                <div
                  className={cn(
                    "absolute inset-0 rounded-xl flex items-center justify-center p-3",
                    card.isMatched
                      ? "bg-emerald-500/20 border-2 border-emerald-500/50"
                      : card.type === "english"
                        ? "bg-cyan-500/20 border border-cyan-500/50"
                        : "bg-amber-500/20 border border-amber-500/50"
                  )}
                  style={{
                    backfaceVisibility: "hidden",
                    transform: "rotateY(180deg)",
                  }}
                >
                  <div className="text-center">
                    <span
                      className={cn(
                        "text-sm sm:text-base font-semibold leading-tight",
                        card.isMatched
                          ? "text-emerald-400"
                          : card.type === "english"
                            ? "text-cyan-400"
                            : "text-amber-400"
                      )}
                    >
                      {card.content}
                    </span>
                    <p className="text-xs text-slate-500 mt-1">
                      {card.type === "english" ? "EN" : "ES"}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Game Complete Modal */}
        {gameComplete && (
          <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
            <Card className="glass border-white/10 max-w-md w-full animate-bounce-in">
              <CardContent className="p-6 text-center">
                <div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-br from-purple-500/20 to-cyan-500/20 flex items-center justify-center mb-4">
                  <Trophy className="w-10 h-10 text-purple-400" />
                </div>
                <h2 className="text-2xl font-bold text-white mb-2">¡Increíble!</h2>
                <p className="text-slate-400 mb-4">Encontraste todos los pares</p>
                
                <div className="flex justify-center gap-6 mb-6">
                  <div className="text-center">
                    <div className="flex items-center justify-center gap-1 text-amber-400">
                      <Zap className="w-5 h-5" />
                      <span className="text-2xl font-bold">
                        {25 + Math.max(0, 30 - moves) + Math.max(0, 60 - timeElapsed)}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500">XP Ganados</p>
                  </div>
                  <div className="text-center">
                    <div className="flex items-center justify-center gap-1 text-purple-400">
                      <Brain className="w-5 h-5" />
                      <span className="text-2xl font-bold">{moves}</span>
                    </div>
                    <p className="text-xs text-slate-500">Movimientos</p>
                  </div>
                  <div className="text-center">
                    <div className="flex items-center justify-center gap-1 text-cyan-400">
                      <Clock className="w-5 h-5" />
                      <span className="text-2xl font-bold">{formatTime(timeElapsed)}</span>
                    </div>
                    <p className="text-xs text-slate-500">Tiempo</p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <Button
                    variant="outline"
                    onClick={resetGame}
                    className="flex-1 border-slate-600 text-slate-300 hover:bg-slate-800"
                  >
                    <RotateCcw className="w-4 h-4 mr-2" />
                    Jugar de Nuevo
                  </Button>
                  <Button
                    onClick={onBack}
                    className="flex-1 bg-gradient-to-r from-purple-500 to-cyan-500"
                  >
                    Continuar
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  )
}
