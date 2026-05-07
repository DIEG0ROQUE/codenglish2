"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  Code2,
  Home,
  Brackets,
  Database,
  Network,
  GitBranch,
  Cpu,
  Trophy,
  User,
  Menu,
  X,
} from "lucide-react"
import { cn } from "@/lib/utils"

const subjects = [
  { id: "programacion", name: "Programación", icon: Brackets, color: "text-emerald-400" },
  { id: "bases-datos", name: "Bases de Datos", icon: Database, color: "text-purple-400" },
  { id: "redes", name: "Redes", icon: Network, color: "text-cyan-400" },
  { id: "ingenieria-software", name: "Ing. Software", icon: GitBranch, color: "text-amber-400" },
  { id: "sistemas-operativos", name: "Sistemas Op.", icon: Cpu, color: "text-slate-400" },
]

export function AppSidebar() {
  const pathname = usePathname()
  const [isOpen, setIsOpen] = useState(false)

  return (
    <>
      {/* Mobile toggle button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 rounded-lg glass text-white"
      >
        {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
      </button>

      {/* Overlay for mobile */}
      {isOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/50 z-40"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed left-0 top-0 h-full w-64 bg-slate-900/95 backdrop-blur-xl border-r border-white/10 z-40 transition-transform duration-300",
          isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="p-6 border-b border-white/10">
            <Link href="/dashboard" className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500/20 to-emerald-500/20 flex items-center justify-center">
                <Code2 className="w-5 h-5 text-cyan-400" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-white">
                  Code<span className="text-cyan-400">nglish</span>
                </h1>
                <p className="text-xs text-slate-500">Inglés Técnico</p>
              </div>
            </Link>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
            {/* Dashboard */}
            <Link
              href="/dashboard"
              onClick={() => setIsOpen(false)}
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-xl transition-all",
                pathname === "/dashboard"
                  ? "bg-cyan-500/20 text-cyan-400"
                  : "text-slate-400 hover:bg-white/5 hover:text-white"
              )}
            >
              <Home className="w-5 h-5" />
              <span className="font-medium">Dashboard</span>
            </Link>

            {/* Subjects section */}
            <div className="pt-4">
              <p className="px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                Materias
              </p>
              <div className="space-y-1">
                {subjects.map((subject) => {
                  const isActive = pathname.startsWith(`/materia/${subject.id}`)
                  return (
                    <Link
                      key={subject.id}
                      href={`/materia/${subject.id}`}
                      onClick={() => setIsOpen(false)}
                      className={cn(
                        "flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all",
                        isActive
                          ? "bg-white/10 text-white"
                          : "text-slate-400 hover:bg-white/5 hover:text-white"
                      )}
                    >
                      <subject.icon className={cn("w-4 h-4", isActive ? subject.color : "")} />
                      <span className="text-sm">{subject.name}</span>
                    </Link>
                  )
                })}
              </div>
            </div>

            {/* Other sections */}
            <div className="pt-4">
              <p className="px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                Más
              </p>
              <Link
                href="/logros"
                onClick={() => setIsOpen(false)}
                className={cn(
                  "flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all",
                  pathname === "/logros"
                    ? "bg-amber-500/20 text-amber-400"
                    : "text-slate-400 hover:bg-white/5 hover:text-white"
                )}
              >
                <Trophy className="w-4 h-4" />
                <span className="text-sm">Logros</span>
              </Link>
              <Link
                href="/perfil"
                onClick={() => setIsOpen(false)}
                className={cn(
                  "flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all",
                  pathname === "/perfil"
                    ? "bg-white/10 text-white"
                    : "text-slate-400 hover:bg-white/5 hover:text-white"
                )}
              >
                <User className="w-4 h-4" />
                <span className="text-sm">Mi Perfil</span>
              </Link>
            </div>
          </nav>

          {/* Footer */}
          <div className="p-4 border-t border-white/10">
            <div className="glass rounded-xl p-3">
              <p className="text-xs text-slate-400 text-center">
                Aprende inglés técnico con minijuegos interactivos
              </p>
            </div>
          </div>
        </div>
      </aside>
    </>
  )
}
