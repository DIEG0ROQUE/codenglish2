"use client"

import { useState, useEffect, use } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  ChevronLeft,
  Gamepad2,
  Grid3X3,
  LayoutGrid,
  BookOpen,
  Trophy,
  Star,
  Zap,
} from "lucide-react"
import { AppSidebar } from "@/components/app-sidebar"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { getCurrentUser } from "@/lib/auth"
import { getSubjectById, type Term } from "@/lib/terms-data"

interface SubjectProgress {
  xp: number
  currentLevel: number
  completedExercises: string[]
  learnedTerms: string[]
  correctAnswers: number
  totalAnswers: number
  completedLevels: number[]
}

const STORAGE_KEY_PREFIX = "codenglish_progress_"

function loadProgress(subjectId: string): SubjectProgress {
  if (typeof window === "undefined") {
    return { xp: 0, currentLevel: 1, completedExercises: [], learnedTerms: [], correctAnswers: 0, totalAnswers: 0, completedLevels: [] }
  }
  const saved = localStorage.getItem(`${STORAGE_KEY_PREFIX}${subjectId}`)
  if (saved) {
    try { return JSON.parse(saved) } catch { /* empty */ }
  }
  return { xp: 0, currentLevel: 1, completedExercises: [], learnedTerms: [], correctAnswers: 0, totalAnswers: 0, completedLevels: [] }
}

const games = [
  {
    id: "flashcards",
    name: "Flashcards",
    description: "Aprende los términos con tarjetas interactivas",
    icon: BookOpen,
    color: "from-cyan-500 to-cyan-600",
    xp: 10,
  },
  {
    id: "quiz",
    name: "Quiz",
    description: "Pon a prueba tu conocimiento",
    icon: Zap,
    color: "from-amber-500 to-amber-600",
    xp: 20,
  },
  {
    id: "wordsearch",
    name: "Sopa de Letras",
    description: "Encuentra los términos escondidos",
    icon: Grid3X3,
    color: "from-emerald-500 to-emerald-600",
    xp: 30,
  },
  {
    id: "memory",
    name: "Memorama",
    description: "Encuentra los pares de términos",
    icon: LayoutGrid,
    color: "from-purple-500 to-purple-600",
    xp: 25,
  },
  {
    id: "crossword",
    name: "Crucigrama",
    description: "Completa el crucigrama con las definiciones",
    icon: Gamepad2,
    color: "from-rose-500 to-rose-600",
    xp: 35,
  },
]

const subjectColors: Record<string, string> = {
  "programacion": "text-emerald-400",
  "bases-datos": "text-purple-400",
  "redes": "text-cyan-400",
  "ingenieria-software": "text-amber-400",
  "sistemas-operativos": "text-slate-400",
}

export default function LevelPage({ params }: { params: Promise<{ id: string; levelId: string }> }) {
  const { id, levelId } = use(params)
  const router = useRouter()
  const [levelName, setLevelName] = useState("")
  const [terms, setTerms] = useState<Term[]>([])
  const [progress, setProgress] = useState<SubjectProgress | null>(null)

  useEffect(() => {
    const user = getCurrentUser()
    if (!user) {
      router.replace("/login")
      return
    }

    const subject = getSubjectById(id)
    if (!subject) {
      router.replace("/dashboard")
      return
    }

    const level = subject.levels.find((l) => l.id === parseInt(levelId))
    if (!level) {
      router.replace(`/materia/${id}`)
      return
    }

    setLevelName(level.name)
    setTerms(level.terms)
    setProgress(loadProgress(id))
  }, [id, levelId, router])

  if (!progress || terms.length === 0) {
    return (
      <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin" />
      </div>
    )
  }

  const learnedCount = terms.filter((t) => progress.learnedTerms.includes(t.id)).length
  const primaryColor = subjectColors[id] || "text-cyan-400"

  return (
    <div className="min-h-screen bg-[#0a0a0f]">
      <AppSidebar />
      <main className="lg:ml-64 min-h-screen">
        <div className="p-6 lg:p-8">
          {/* Header */}
          <header className="mb-8">
            <Link
              href={`/materia/${id}`}
              className="inline-flex items-center gap-2 text-slate-400 hover:text-white mb-4 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
              Volver a la materia
            </Link>

            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
              <div>
                <p className={cn("text-sm font-medium", primaryColor)}>Nivel {levelId}</p>
                <h1 className="text-3xl font-bold text-white">{levelName}</h1>
                <p className="text-slate-400 mt-1">{terms.length} términos para aprender</p>
              </div>

              <div className="flex items-center gap-4">
                <div className="glass rounded-xl px-4 py-3 flex items-center gap-3">
                  <Star className="w-5 h-5 text-cyan-400" />
                  <div>
                    <p className="text-lg font-bold text-white">{learnedCount}/{terms.length}</p>
                    <p className="text-xs text-slate-400">Aprendidos</p>
                  </div>
                </div>
                <div className="glass rounded-xl px-4 py-3 flex items-center gap-3">
                  <Trophy className="w-5 h-5 text-amber-400" />
                  <div>
                    <p className="text-lg font-bold text-white">{progress.xp}</p>
                    <p className="text-xs text-slate-400">XP Total</p>
                  </div>
                </div>
              </div>
            </div>
          </header>

          {/* Games Grid */}
          <section>
            <h2 className="text-xl font-semibold text-white mb-4">Elige un Minijuego</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {games.map((game) => (
                <Link key={game.id} href={`/materia/${id}/nivel/${levelId}/juego/${game.id}`}>
                  <Card className="glass border-white/10 hover:border-white/20 transition-all duration-300 cursor-pointer group h-full">
                    <CardContent className="p-5">
                      <div className={cn(
                        "w-14 h-14 rounded-2xl bg-gradient-to-br flex items-center justify-center mb-4 transition-transform group-hover:scale-110",
                        game.color
                      )}>
                        <game.icon className="w-7 h-7 text-white" />
                      </div>
                      <h3 className="text-lg font-semibold text-white mb-1">{game.name}</h3>
                      <p className="text-sm text-slate-400 mb-3">{game.description}</p>
                      <div className="flex items-center gap-2">
                        <Zap className="w-4 h-4 text-amber-400" />
                        <span className="text-sm text-amber-400 font-medium">+{game.xp} XP</span>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </section>

          {/* Terms Preview */}
          <section className="mt-8">
            <h2 className="text-xl font-semibold text-white mb-4">Términos de este Nivel</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {terms.map((term) => {
                const learned = progress.learnedTerms.includes(term.id)
                return (
                  <div
                    key={term.id}
                    className={cn(
                      "glass rounded-xl p-4 border transition-all",
                      learned
                        ? "border-emerald-500/30 bg-emerald-500/5"
                        : "border-white/10"
                    )}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="font-semibold text-white">{term.english}</h3>
                      {learned && (
                        <span className="w-5 h-5 rounded-full bg-emerald-500 flex items-center justify-center">
                          <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                          </svg>
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-cyan-400 mb-1">{term.spanish}</p>
                    <p className="text-xs text-slate-400">{term.definition}</p>
                  </div>
                )
              })}
            </div>
          </section>
        </div>
      </main>
    </div>
  )
}
