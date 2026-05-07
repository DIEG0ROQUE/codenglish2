"use client"

import { useState, useEffect, useMemo } from "react"
import { ChevronLeft, Trophy, Zap, Clock, CheckCircle2, XCircle, RotateCcw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { cn } from "@/lib/utils"
import type { Term } from "@/lib/terms-data"

interface QuizGameProps {
  terms: Term[]
  subjectId: string
  levelId: number
  levelName: string
  onComplete: (xp: number, learnedTerms: string[], correct: number, total: number) => void
  onBack: () => void
}

interface Question {
  term: Term
  type: "en-to-es" | "es-to-en" | "definition"
  options: string[]
  correctAnswer: string
}

function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }
  return shuffled
}

function generateQuestions(terms: Term[]): Question[] {
  const questions: Question[] = []
  
  terms.forEach((term) => {
    const otherTerms = terms.filter((t) => t.id !== term.id)
    const questionTypes: ("en-to-es" | "es-to-en" | "definition")[] = ["en-to-es", "es-to-en", "definition"]
    const type = questionTypes[Math.floor(Math.random() * questionTypes.length)]
    
    let correctAnswer: string
    let wrongAnswers: string[]
    
    switch (type) {
      case "en-to-es":
        correctAnswer = term.spanish
        wrongAnswers = shuffleArray(otherTerms).slice(0, 3).map((t) => t.spanish)
        break
      case "es-to-en":
        correctAnswer = term.english
        wrongAnswers = shuffleArray(otherTerms).slice(0, 3).map((t) => t.english)
        break
      case "definition":
        correctAnswer = term.english
        wrongAnswers = shuffleArray(otherTerms).slice(0, 3).map((t) => t.english)
        break
    }
    
    questions.push({
      term,
      type,
      options: shuffleArray([correctAnswer, ...wrongAnswers]),
      correctAnswer,
    })
  })
  
  return shuffleArray(questions)
}

export function QuizGame({ terms, levelName, onComplete, onBack }: QuizGameProps) {
  const questions = useMemo(() => generateQuestions(terms), [terms])
  
  const [currentIndex, setCurrentIndex] = useState(0)
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null)
  const [isAnswered, setIsAnswered] = useState(false)
  const [correctCount, setCorrectCount] = useState(0)
  const [learnedTermIds, setLearnedTermIds] = useState<string[]>([])
  const [timeElapsed, setTimeElapsed] = useState(0)
  const [gameComplete, setGameComplete] = useState(false)

  const currentQuestion = questions[currentIndex]
  const progress = ((currentIndex + 1) / questions.length) * 100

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

  const handleSelectAnswer = (answer: string) => {
    if (isAnswered) return
    
    setSelectedAnswer(answer)
    setIsAnswered(true)
    
    const isCorrect = answer === currentQuestion.correctAnswer
    if (isCorrect) {
      setCorrectCount((c) => c + 1)
      if (!learnedTermIds.includes(currentQuestion.term.id)) {
        setLearnedTermIds((prev) => [...prev, currentQuestion.term.id])
      }
    }
  }

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1)
      setSelectedAnswer(null)
      setIsAnswered(false)
    } else {
      // Game complete
      setGameComplete(true)
      const accuracy = correctCount / questions.length
      const xp = Math.round(20 + accuracy * 30 + Math.max(0, 60 - timeElapsed) * 0.5)
      onComplete(xp, learnedTermIds, correctCount, questions.length)
    }
  }

  const getQuestionText = () => {
    switch (currentQuestion.type) {
      case "en-to-es":
        return `¿Cuál es la traducción de "${currentQuestion.term.english}"?`
      case "es-to-en":
        return `¿Cómo se dice "${currentQuestion.term.spanish}" en inglés?`
      case "definition":
        return `¿A qué término corresponde esta definición?\n"${currentQuestion.term.definition}"`
    }
  }

  const resetGame = () => {
    setCurrentIndex(0)
    setSelectedAnswer(null)
    setIsAnswered(false)
    setCorrectCount(0)
    setLearnedTermIds([])
    setTimeElapsed(0)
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
          <div className="flex items-center gap-4">
            <div className="glass rounded-lg px-3 py-2 flex items-center gap-2">
              <Clock className="w-4 h-4 text-cyan-400" />
              <span className="text-white font-mono">{formatTime(timeElapsed)}</span>
            </div>
            <div className="glass rounded-lg px-3 py-2 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span className="text-white font-mono">{correctCount}/{currentIndex + (isAnswered ? 1 : 0)}</span>
            </div>
          </div>
        </div>

        {/* Progress */}
        <div className="mb-8">
          <Progress value={progress} className="h-2 bg-slate-800" />
          <p className="text-right text-xs text-slate-500 mt-1">
            Pregunta {currentIndex + 1} de {questions.length}
          </p>
        </div>

        {!gameComplete && (
          <>
            {/* Question */}
            <Card className="glass border-white/10 mb-6">
              <CardContent className="p-6">
                <p className="text-sm text-cyan-400 mb-2">
                  {currentQuestion.type === "definition" ? "Definición" : "Traducción"}
                </p>
                <h2 className="text-xl font-semibold text-white whitespace-pre-line">
                  {getQuestionText()}
                </h2>
              </CardContent>
            </Card>

            {/* Options */}
            <div className="grid gap-3 mb-6">
              {currentQuestion.options.map((option, index) => {
                const isSelected = selectedAnswer === option
                const isCorrect = option === currentQuestion.correctAnswer
                
                let optionStyle = "border-white/10 hover:border-white/30"
                if (isAnswered) {
                  if (isCorrect) {
                    optionStyle = "border-emerald-500 bg-emerald-500/20"
                  } else if (isSelected && !isCorrect) {
                    optionStyle = "border-red-500 bg-red-500/20"
                  }
                } else if (isSelected) {
                  optionStyle = "border-cyan-500 bg-cyan-500/10"
                }
                
                return (
                  <button
                    key={index}
                    onClick={() => handleSelectAnswer(option)}
                    disabled={isAnswered}
                    className={cn(
                      "glass rounded-xl p-4 text-left transition-all border-2",
                      optionStyle
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <div className={cn(
                        "w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold",
                        isAnswered && isCorrect
                          ? "bg-emerald-500 text-white"
                          : isAnswered && isSelected && !isCorrect
                            ? "bg-red-500 text-white"
                            : "bg-slate-800 text-slate-400"
                      )}>
                        {isAnswered && isCorrect ? (
                          <CheckCircle2 className="w-5 h-5" />
                        ) : isAnswered && isSelected && !isCorrect ? (
                          <XCircle className="w-5 h-5" />
                        ) : (
                          String.fromCharCode(65 + index)
                        )}
                      </div>
                      <span className={cn(
                        "font-medium",
                        isAnswered && isCorrect ? "text-emerald-400" : "text-white"
                      )}>
                        {option}
                      </span>
                    </div>
                  </button>
                )
              })}
            </div>

            {/* Next button */}
            {isAnswered && (
              <Button
                onClick={handleNext}
                className="w-full bg-gradient-to-r from-cyan-500 to-emerald-500"
              >
                {currentIndex < questions.length - 1 ? "Siguiente Pregunta" : "Ver Resultados"}
              </Button>
            )}
          </>
        )}

        {/* Game Complete */}
        {gameComplete && (
          <Card className="glass border-white/10">
            <CardContent className="p-6 text-center">
              <div className={cn(
                "w-20 h-20 mx-auto rounded-full flex items-center justify-center mb-4",
                correctCount >= questions.length * 0.7
                  ? "bg-gradient-to-br from-emerald-500/20 to-cyan-500/20"
                  : "bg-gradient-to-br from-amber-500/20 to-orange-500/20"
              )}>
                <Trophy className={cn(
                  "w-10 h-10",
                  correctCount >= questions.length * 0.7 ? "text-emerald-400" : "text-amber-400"
                )} />
              </div>
              
              <h2 className="text-2xl font-bold text-white mb-2">
                {correctCount >= questions.length * 0.7 ? "¡Excelente!" : "¡Buen Intento!"}
              </h2>
              <p className="text-slate-400 mb-4">
                Respondiste correctamente {correctCount} de {questions.length} preguntas
              </p>
              
              <div className="flex justify-center gap-6 mb-6">
                <div className="text-center">
                  <div className="flex items-center justify-center gap-1 text-emerald-400">
                    <CheckCircle2 className="w-5 h-5" />
                    <span className="text-2xl font-bold">{correctCount}</span>
                  </div>
                  <p className="text-xs text-slate-500">Correctas</p>
                </div>
                <div className="text-center">
                  <div className="flex items-center justify-center gap-1 text-amber-400">
                    <Zap className="w-5 h-5" />
                    <span className="text-2xl font-bold">
                      {Math.round(20 + (correctCount / questions.length) * 30 + Math.max(0, 60 - timeElapsed) * 0.5)}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">XP Ganados</p>
                </div>
                <div className="text-center">
                  <div className="flex items-center justify-center gap-1 text-cyan-400">
                    <Clock className="w-5 h-5" />
                    <span className="text-2xl font-bold">{formatTime(timeElapsed)}</span>
                  </div>
                  <p className="text-xs text-slate-500">Tiempo</p>
                </div>
              </div>

              {/* Accuracy bar */}
              <div className="mb-6">
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-slate-400">Precisión</span>
                  <span className="text-white font-medium">
                    {Math.round((correctCount / questions.length) * 100)}%
                  </span>
                </div>
                <Progress value={(correctCount / questions.length) * 100} className="h-3 bg-slate-800" />
              </div>

              <div className="flex gap-3">
                <Button
                  variant="outline"
                  onClick={resetGame}
                  className="flex-1 border-slate-600 text-slate-300 hover:bg-slate-800"
                >
                  <RotateCcw className="w-4 h-4 mr-2" />
                  Intentar de Nuevo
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
