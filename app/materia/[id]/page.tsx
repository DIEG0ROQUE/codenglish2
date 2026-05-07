"use client"

import { useState, useEffect, use } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  ChevronLeft,
  Lock,
  CheckCircle2,
  Star,
  Zap,
  Trophy,
  Play,
  Sparkles,
} from "lucide-react"
import { AppSidebar } from "@/components/app-sidebar"
import { Card, CardContent } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { getCurrentUser } from "@/lib/auth"
import { getSubjectById, type Subject } from "@/lib/terms-data"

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

const subjectColors: Record<string, { primary: string; bg: string; glow: string }> = {
  "programacion": { primary: "text-emerald-400", bg: "from-emerald-500/20 to-emerald-600/10", glow: "glow-emerald" },
  "bases-datos": { primary: "text-purple-400", bg: "from-purple-500/20 to-purple-600/10", glow: "glow-purple" },
  "redes": { primary: "text-cyan-400", bg: "from-cyan-500/20 to-cyan-600/10", glow: "glow-cyan" },
  "ingenieria-software": { primary: "text-amber-400", bg: "from-amber-500/20 to-amber-600/10", glow: "glow-amber" },
  "sistemas-operativos": { primary: "text-slate-400", bg: "from-slate-500/20 to-slate-600/10", glow: "" },
}

export default function SubjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const [subject, setSubject] = useState<Subject | null>(null)
  const [progress, setProgress] = useState<SubjectProgress | null>(null)
  const [selectedLevel, setSelectedLevel] = useState<number | null>(null)

  useEffect(() => {
    const user = getCurrentUser()
    if (!user) {
      router.replace("/login")
      return
    }

    const subjectData = getSubjectById(id)
    if (!subjectData) {
      router.replace("/dashboard")
      return
    }

    setSubject(subjectData)
    setProgress(loadProgress(id))
  }, [id, router])

  if (!subject || !progress) {
    return (
      <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin" />
      </div>
    )
  }

  const colors = subjectColors[id] || subjectColors["programacion"]
  const totalTerms = subject.levels.reduce((acc, level) => acc + level.terms.length, 0)
  const progressPercent = Math.round((progress.learnedTerms.length / totalTerms) * 100)

  const isLevelUnlocked = (levelId: number) => {
    if (levelId === 1) return true
    const prevLevel = subject.levels.find(l => l.id === levelId - 1)
    if (!prevLevel) return true
    return progress.completedLevels.includes(levelId - 1)
  }

  const isLevelCompleted = (levelId: number) => {
    return progress.completedLevels.includes(levelId)
  }

  return (
    <div className="min-h-screen bg-[#0a0a0f]">
      <AppSidebar />
      <main className="lg:ml-64 min-h-screen">
        <div className="p-6 lg:p-8">
          {/* Header */}
          <header className="mb-8">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 text-slate-400 hover:text-white mb-4 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
              Volver al Dashboard
            </Link>

            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
              <div>
                <h1 className={cn("text-3xl font-bold", colors.primary)}>{subject.name}</h1>
                <p className="text-slate-400 mt-1">Domina el vocabulario técnico en inglés</p>
              </div>

              <div className="flex items-center gap-4">
                <div className="glass rounded-xl px-4 py-3 flex items-center gap-3">
                  <Zap className="w-5 h-5 text-amber-400" />
                  <div>
                    <p className="text-lg font-bold text-white">{progress.xp}</p>
                    <p className="text-xs text-slate-400">XP</p>
                  </div>
                </div>
                <div className="glass rounded-xl px-4 py-3 flex items-center gap-3">
                  <Star className="w-5 h-5 text-cyan-400" />
                  <div>
                    <p className="text-lg font-bold text-white">{progress.learnedTerms.length}</p>
                    <p className="text-xs text-slate-400">Términos</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Progress bar */}
            <div className="mt-6 glass rounded-xl p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-slate-400">Progreso General</span>
                <span className={cn("text-sm font-medium", colors.primary)}>{progressPercent}%</span>
              </div>
              <Progress value={progressPercent} className="h-3 bg-slate-800" />
              <p className="text-xs text-slate-500 mt-2">
                {progress.learnedTerms.length} de {totalTerms} términos aprendidos
              </p>
            </div>
          </header>

          {/* Levels Grid */}
          <section>
            <h2 className="text-xl font-semibold text-white mb-4">Niveles</h2>
            <div className="grid gap-4">
              {subject.levels.map((level, index) => {
                const unlocked = isLevelUnlocked(level.id)
                const completed = isLevelCompleted(level.id)
                const levelTermsLearned = level.terms.filter(t => 
                  progress.learnedTerms.includes(t.id)
                ).length
                const levelProgress = Math.round((levelTermsLearned / level.terms.length) * 100)

                return (
                  <Card
                    key={level.id}
                    className={cn(
                      "glass border-white/10 transition-all duration-300",
                      unlocked ? "hover:border-white/20 cursor-pointer" : "opacity-60 cursor-not-allowed",
                      selectedLevel === level.id && colors.glow
                    )}
                    onClick={() => unlocked && setSelectedLevel(selectedLevel === level.id ? null : level.id)}
                  >
                    <CardContent className="p-5">
                      <div className="flex items-center gap-4">
                        {/* Level number */}
                        <div className={cn(
                          "w-14 h-14 rounded-2xl flex items-center justify-center font-bold text-xl transition-all",
                          completed
                            ? "bg-emerald-500/20 text-emerald-400"
                            : unlocked
                              ? cn("bg-gradient-to-br", colors.bg, colors.primary)
                              : "bg-slate-800 text-slate-500"
                        )}>
                          {completed ? (
                            <CheckCircle2 className="w-7 h-7" />
                          ) : unlocked ? (
                            level.id
                          ) : (
                            <Lock className="w-5 h-5" />
                          )}
                        </div>

                        {/* Level info */}
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="text-lg font-semibold text-white">{level.name}</h3>
                            {completed && (
                              <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 text-xs font-medium">
                                Completado
                              </span>
                            )}
                          </div>
                          <p className="text-sm text-slate-400">{level.description}</p>
                          <div className="flex items-center gap-4 mt-2">
                            <span className="text-xs text-slate-500">{level.terms.length} términos</span>
                            {unlocked && (
                              <div className="flex items-center gap-2 flex-1">
                                <Progress value={levelProgress} className="h-1.5 bg-slate-800 flex-1 max-w-32" />
                                <span className="text-xs text-slate-400">{levelProgress}%</span>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Action */}
                        {unlocked && (
                          <div className="flex items-center gap-2">
                            {completed ? (
                              <Link href={`/materia/${id}/nivel/${level.id}`}>
                                <Button variant="outline" size="sm" className="border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10">
                                  <Trophy className="w-4 h-4 mr-1" />
                                  Repasar
                                </Button>
                              </Link>
                            ) : (
                              <Link href={`/materia/${id}/nivel/${level.id}`}>
                                <Button className={cn(
                                  "bg-gradient-to-r",
                                  id === "programacion" && "from-emerald-500 to-emerald-600",
                                  id === "bases-datos" && "from-purple-500 to-purple-600",
                                  id === "redes" && "from-cyan-500 to-cyan-600",
                                  id === "ingenieria-software" && "from-amber-500 to-amber-600",
                                  id === "sistemas-operativos" && "from-slate-500 to-slate-600"
                                )}>
                                  <Play className="w-4 h-4 mr-1" />
                                  Jugar
                                </Button>
                              </Link>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Expanded content */}
                      {selectedLevel === level.id && unlocked && (
                        <div className="mt-4 pt-4 border-t border-white/10">
                          <h4 className="text-sm font-medium text-white mb-3">Términos de este nivel:</h4>
                          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
                            {level.terms.map((term) => {
                              const learned = progress.learnedTerms.includes(term.id)
                              return (
                                <div
                                  key={term.id}
                                  className={cn(
                                    "px-3 py-2 rounded-lg text-sm",
                                    learned
                                      ? "bg-emerald-500/20 text-emerald-400"
                                      : "bg-slate-800/50 text-slate-400"
                                  )}
                                >
                                  <div className="flex items-center gap-2">
                                    {learned && <CheckCircle2 className="w-3 h-3" />}
                                    <span>{term.english}</span>
                                  </div>
                                </div>
                              )
                            })}
                          </div>

                          <div className="mt-4 flex items-center gap-3">
                            <Link href={`/materia/${id}/nivel/${level.id}`} className="flex-1">
                              <Button className={cn(
                                "w-full bg-gradient-to-r",
                                id === "programacion" && "from-emerald-500 to-emerald-600",
                                id === "bases-datos" && "from-purple-500 to-purple-600",
                                id === "redes" && "from-cyan-500 to-cyan-600",
                                id === "ingenieria-software" && "from-amber-500 to-amber-600",
                                id === "sistemas-operativos" && "from-slate-500 to-slate-600"
                              )}>
                                <Sparkles className="w-4 h-4 mr-2" />
                                Comenzar Nivel
                              </Button>
                            </Link>
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          </section>
        </div>
      </main>
    </div>
  )
}
