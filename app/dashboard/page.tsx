"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  Brackets,
  Database,
  Network,
  GitBranch,
  Cpu,
  Zap,
  Trophy,
  Star,
  ChevronRight,
  Flame,
  LogOut,
} from "lucide-react"
import { AppSidebar } from "@/components/app-sidebar"
import { Card, CardContent } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { cn } from "@/lib/utils"
import { getCurrentUser, logoutUser } from "@/lib/auth"

const subjectsConfig = [
  {
    id: "programacion",
    name: "Programación",
    subtitle: "Java & POO",
    icon: Brackets,
    color: "emerald",
    colorClass: "text-emerald-400",
    bgClass: "from-emerald-500/20 to-emerald-600/10",
    glowClass: "glow-emerald",
    levels: 5,
    terms: 60,
  },
  {
    id: "bases-datos",
    name: "Bases de Datos",
    subtitle: "SQL & NoSQL",
    icon: Database,
    color: "purple",
    colorClass: "text-purple-400",
    bgClass: "from-purple-500/20 to-purple-600/10",
    glowClass: "glow-purple",
    levels: 5,
    terms: 60,
  },
  {
    id: "redes",
    name: "Redes",
    subtitle: "Networking & Protocols",
    icon: Network,
    color: "cyan",
    colorClass: "text-cyan-400",
    bgClass: "from-cyan-500/20 to-cyan-600/10",
    glowClass: "glow-cyan",
    levels: 5,
    terms: 60,
  },
  {
    id: "ingenieria-software",
    name: "Ingeniería de Software",
    subtitle: "Design Patterns & Agile",
    icon: GitBranch,
    color: "amber",
    colorClass: "text-amber-400",
    bgClass: "from-amber-500/20 to-amber-600/10",
    glowClass: "glow-amber",
    levels: 5,
    terms: 60,
  },
  {
    id: "sistemas-operativos",
    name: "Sistemas Operativos",
    subtitle: "OS Concepts & Kernel",
    icon: Cpu,
    color: "slate",
    colorClass: "text-slate-400",
    bgClass: "from-slate-500/20 to-slate-600/10",
    glowClass: "",
    levels: 5,
    terms: 60,
  },
]

interface SubjectProgress {
  xp: number
  currentLevel: number
  completedExercises: string[]
  learnedTerms: string[]
  correctAnswers: number
  totalAnswers: number
}

const STORAGE_KEY_PREFIX = "codenglish_progress_"

function loadProgress(subjectId: string): SubjectProgress {
  if (typeof window === "undefined") {
    return { xp: 0, currentLevel: 1, completedExercises: [], learnedTerms: [], correctAnswers: 0, totalAnswers: 0 }
  }
  const saved = localStorage.getItem(`${STORAGE_KEY_PREFIX}${subjectId}`)
  if (saved) {
    try { return JSON.parse(saved) } catch { /* empty */ }
  }
  return { xp: 0, currentLevel: 1, completedExercises: [], learnedTerms: [], correctAnswers: 0, totalAnswers: 0 }
}

export default function Dashboard() {
  const router = useRouter()
  const [hoveredCard, setHoveredCard] = useState<string | null>(null)
  const [userName, setUserName] = useState("Ingeniero")
  const [subjectsWithProgress, setSubjectsWithProgress] = useState(
    subjectsConfig.map(s => ({ ...s, progress: 0, currentLevel: 1, xp: 0 }))
  )
  const [globalStats, setGlobalStats] = useState({
    totalXP: 0, totalTerms: 0, globalLevel: 1, accuracy: 0, streak: 0,
  })

  useEffect(() => {
    const user = getCurrentUser()
    if (!user) {
      router.replace("/login")
      return
    }
    // Mostrar solo el primer nombre
    const firstName = user.name.split(" ")[0]
    setUserName(firstName)

    const updatedSubjects = subjectsConfig.map(subject => {
      const progress = loadProgress(subject.id)
      const totalExercises = 60 // 5 levels * 12 terms
      const progressPercent = Math.round((progress.completedExercises.length / totalExercises) * 100)
      return { ...subject, progress: progressPercent, currentLevel: progress.currentLevel, xp: progress.xp }
    })
    setSubjectsWithProgress(updatedSubjects)

    let totalXP = 0, totalTerms = 0, totalCorrect = 0, totalAnswers = 0
    subjectsConfig.forEach(subject => {
      const progress = loadProgress(subject.id)
      totalXP += progress.xp
      totalTerms += progress.learnedTerms.length
      totalCorrect += progress.correctAnswers
      totalAnswers += progress.totalAnswers
    })
    const globalLevel = Math.floor(totalXP / 500) + 1
    const accuracy = totalAnswers > 0 ? Math.round((totalCorrect / totalAnswers) * 100) : 0
    setGlobalStats({ totalXP, totalTerms, globalLevel, accuracy, streak: 0 })
  }, [router])

  const handleLogout = () => {
    logoutUser()
    router.replace("/login")
  }

  return (
    <div className="min-h-screen bg-[#0a0a0f]">
      <AppSidebar />
      <main className="lg:ml-64 min-h-screen">
        <div className="p-6 lg:p-8">
          {/* Header */}
          <header className="mb-8">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h1 className="text-2xl lg:text-3xl font-bold text-white">
                  ¡Bienvenido, <span className="text-cyan-400">{userName}</span>!
                </h1>
                <p className="text-slate-400 mt-1">Continúa tu aprendizaje de inglés técnico</p>
              </div>
              <div className="flex items-center gap-3">
                <div className="glass rounded-xl px-4 py-3 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-orange-500/20 to-red-500/20 flex items-center justify-center">
                    <Flame className="w-5 h-5 text-orange-400" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-white">
                      {globalStats.streak > 0 ? `Racha de ${globalStats.streak} días` : "Racha de 0 días"}
                    </p>
                    <p className="text-xs text-slate-400">{globalStats.streak > 0 ? "¡Sigue así!" : "Comienza hoy"}</p>
                  </div>
                </div>
                <button onClick={handleLogout} className="glass rounded-xl p-3 hover:bg-white/10 transition-colors" title="Cerrar sesión">
                  <LogOut className="w-5 h-5 text-slate-400" />
                </button>
              </div>
            </div>
          </header>

          {/* Stats Row */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {[
              { label: "XP Total", value: globalStats.totalXP.toLocaleString(), icon: Zap, color: "text-amber-400" },
              { label: "Términos Aprendidos", value: globalStats.totalTerms.toString(), icon: Star, color: "text-cyan-400" },
              { label: "Nivel Global", value: globalStats.globalLevel.toString(), icon: Trophy, color: "text-emerald-400" },
              { label: "Precisión", value: `${globalStats.accuracy}%`, icon: ChevronRight, color: "text-purple-400" },
            ].map((stat) => (
              <Card key={stat.label} className="glass border-white/10 hover:border-white/20 transition-colors">
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <stat.icon className={cn("w-5 h-5", stat.color)} />
                    <div>
                      <p className="text-2xl font-bold text-white">{stat.value}</p>
                      <p className="text-xs text-slate-400">{stat.label}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Subjects Grid */}
          <section>
            <h2 className="text-xl font-semibold text-white mb-4">Selecciona una Materia</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {subjectsWithProgress.map((subject) => (
                <Link
                  key={subject.id}
                  href={`/materia/${subject.id}`}
                  onMouseEnter={() => setHoveredCard(subject.id)}
                  onMouseLeave={() => setHoveredCard(null)}
                >
                  <Card className={cn(
                    "glass border-white/10 hover:border-white/20 transition-all duration-300 cursor-pointer group overflow-hidden",
                    hoveredCard === subject.id && subject.glowClass
                  )}>
                    <CardContent className="p-5">
                      <div className="flex items-start justify-between mb-4">
                        <div className={cn("w-12 h-12 rounded-xl bg-gradient-to-br flex items-center justify-center transition-transform duration-300 group-hover:scale-110", subject.bgClass)}>
                          <subject.icon className={cn("w-6 h-6", subject.colorClass)} />
                        </div>
                        <div className="flex items-center gap-1 glass px-2 py-1 rounded-full">
                          <Star className="w-3 h-3 text-amber-400" />
                          <span className="text-xs text-white font-medium">Nivel {subject.currentLevel}</span>
                        </div>
                      </div>
                      <h3 className="text-lg font-semibold text-white mb-1">{subject.name}</h3>
                      <p className="text-sm text-slate-400 mb-4">{subject.subtitle}</p>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-slate-400">Progreso</span>
                          <span className={cn("font-medium", subject.colorClass)}>{subject.progress}%</span>
                        </div>
                        <Progress value={subject.progress} className="h-2 bg-slate-800" />
                        <div className="flex items-center justify-between text-xs text-slate-500">
                          <span>{subject.terms} términos técnicos</span>
                          <span>{subject.xp} XP</span>
                        </div>
                      </div>
                      <div className="mt-4 flex items-center justify-end opacity-0 group-hover:opacity-100 transition-opacity">
                        <span className={cn("text-sm font-medium", subject.colorClass)}>
                          {subject.progress > 0 ? "Continuar" : "Comenzar"}
                        </span>
                        <ChevronRight className={cn("w-4 h-4 ml-1", subject.colorClass)} />
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </section>

          {/* Getting Started Section */}
          <section className="mt-8">
            <h2 className="text-xl font-semibold text-white mb-4">¿Cómo funciona?</h2>
            <Card className="glass border-white/10">
              <CardContent className="p-6">
                <div className="grid sm:grid-cols-3 gap-6">
                  {[
                    { n: "1", color: "cyan", title: "Elige una materia", desc: "Selecciona la materia que quieres practicar en inglés" },
                    { n: "2", color: "emerald", title: "Aprende los términos", desc: "Estudia el vocabulario técnico nivel por nivel" },
                    { n: "3", color: "purple", title: "Juega y practica", desc: "Sopa de letras, memoramas, crucigramas y más minijuegos" },
                  ].map(item => (
                    <div key={item.n} className="text-center">
                      <div className={cn(
                        "w-12 h-12 mx-auto rounded-xl flex items-center justify-center mb-3",
                        item.color === "cyan" && "bg-cyan-500/20",
                        item.color === "emerald" && "bg-emerald-500/20",
                        item.color === "purple" && "bg-purple-500/20"
                      )}>
                        <span className={cn(
                          "text-xl font-bold",
                          item.color === "cyan" && "text-cyan-400",
                          item.color === "emerald" && "text-emerald-400",
                          item.color === "purple" && "text-purple-400"
                        )}>{item.n}</span>
                      </div>
                      <h3 className="font-semibold text-white mb-1">{item.title}</h3>
                      <p className="text-sm text-slate-400">{item.desc}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </section>
        </div>
      </main>
    </div>
  )
}
