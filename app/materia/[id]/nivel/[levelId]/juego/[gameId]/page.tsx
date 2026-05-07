"use client"

import { useState, useEffect, use } from "react"
import { useRouter } from "next/navigation"
import { getCurrentUser } from "@/lib/auth"
import { getSubjectById, type Term } from "@/lib/terms-data"
import { FlashcardsGame } from "@/components/games/flashcards"
import { QuizGame } from "@/components/games/quiz"
import { WordSearchGame } from "@/components/games/word-search"
import { MemoryGame } from "@/components/games/memory"
import { CrosswordGame } from "@/components/games/crossword"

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

function saveProgress(subjectId: string, progress: SubjectProgress) {
  localStorage.setItem(`${STORAGE_KEY_PREFIX}${subjectId}`, JSON.stringify(progress))
}

export default function GamePage({ params }: { params: Promise<{ id: string; levelId: string; gameId: string }> }) {
  const { id, levelId, gameId } = use(params)
  const router = useRouter()
  const [terms, setTerms] = useState<Term[]>([])
  const [levelName, setLevelName] = useState("")
  const [isLoading, setIsLoading] = useState(true)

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
    setIsLoading(false)
  }, [id, levelId, router])

  const handleGameComplete = (xpEarned: number, learnedTermIds: string[], correct: number, total: number) => {
    const progress = loadProgress(id)
    
    // Update XP
    progress.xp += xpEarned
    
    // Update learned terms
    learnedTermIds.forEach((termId) => {
      if (!progress.learnedTerms.includes(termId)) {
        progress.learnedTerms.push(termId)
      }
    })
    
    // Update stats
    progress.correctAnswers += correct
    progress.totalAnswers += total
    
    // Mark exercise as completed
    const exerciseKey = `${levelId}-${gameId}`
    if (!progress.completedExercises.includes(exerciseKey)) {
      progress.completedExercises.push(exerciseKey)
    }
    
    // Check if level is completed (all terms learned for this level)
    const levelNum = parseInt(levelId)
    const subject = getSubjectById(id)
    if (subject) {
      const level = subject.levels.find((l) => l.id === levelNum)
      if (level) {
        const allTermsLearned = level.terms.every((t) => progress.learnedTerms.includes(t.id))
        if (allTermsLearned && !progress.completedLevels.includes(levelNum)) {
          progress.completedLevels.push(levelNum)
          progress.currentLevel = Math.max(progress.currentLevel, levelNum + 1)
        }
      }
    }
    
    saveProgress(id, progress)
  }

  const handleBack = () => {
    router.push(`/materia/${id}/nivel/${levelId}`)
  }

  if (isLoading || terms.length === 0) {
    return (
      <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin" />
      </div>
    )
  }

  const gameProps = {
    terms,
    subjectId: id,
    levelId: parseInt(levelId),
    levelName,
    onComplete: handleGameComplete,
    onBack: handleBack,
  }

  switch (gameId) {
    case "flashcards":
      return <FlashcardsGame {...gameProps} />
    case "quiz":
      return <QuizGame {...gameProps} />
    case "wordsearch":
      return <WordSearchGame {...gameProps} />
    case "memory":
      return <MemoryGame {...gameProps} />
    case "crossword":
      return <CrosswordGame {...gameProps} />
    default:
      router.replace(`/materia/${id}/nivel/${levelId}`)
      return null
  }
}
