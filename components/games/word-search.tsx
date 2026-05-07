"use client"

import { useState, useEffect, useCallback } from "react"
import { ChevronLeft, Trophy, Zap, Clock, CheckCircle2, RotateCcw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import type { Term } from "@/lib/terms-data"

interface WordSearchGameProps {
  terms: Term[]
  subjectId: string
  levelId: number
  levelName: string
  onComplete: (xp: number, learnedTerms: string[], correct: number, total: number) => void
  onBack: () => void
}

const GRID_SIZE = 12
const DIRECTIONS = [
  [0, 1],   // right
  [1, 0],   // down
  [1, 1],   // diagonal down-right
  [0, -1],  // left
  [-1, 0],  // up
  [-1, -1], // diagonal up-left
  [1, -1],  // diagonal down-left
  [-1, 1],  // diagonal up-right
]

function createGrid(words: string[]): { grid: string[][]; wordPositions: Map<string, number[][]> } {
  const grid: string[][] = Array(GRID_SIZE).fill(null).map(() => Array(GRID_SIZE).fill(""))
  const wordPositions = new Map<string, number[][]>()
  
  // Sort words by length (longer first for better placement)
  const sortedWords = [...words].sort((a, b) => b.length - a.length)
  
  for (const word of sortedWords) {
    let placed = false
    let attempts = 0
    
    while (!placed && attempts < 100) {
      const direction = DIRECTIONS[Math.floor(Math.random() * DIRECTIONS.length)]
      const startRow = Math.floor(Math.random() * GRID_SIZE)
      const startCol = Math.floor(Math.random() * GRID_SIZE)
      
      // Check if word fits
      const positions: number[][] = []
      let canPlace = true
      
      for (let i = 0; i < word.length; i++) {
        const row = startRow + direction[0] * i
        const col = startCol + direction[1] * i
        
        if (row < 0 || row >= GRID_SIZE || col < 0 || col >= GRID_SIZE) {
          canPlace = false
          break
        }
        
        if (grid[row][col] !== "" && grid[row][col] !== word[i]) {
          canPlace = false
          break
        }
        
        positions.push([row, col])
      }
      
      if (canPlace) {
        for (let i = 0; i < word.length; i++) {
          grid[positions[i][0]][positions[i][1]] = word[i]
        }
        wordPositions.set(word, positions)
        placed = true
      }
      
      attempts++
    }
  }
  
  // Fill empty cells with random letters
  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
  for (let i = 0; i < GRID_SIZE; i++) {
    for (let j = 0; j < GRID_SIZE; j++) {
      if (grid[i][j] === "") {
        grid[i][j] = letters[Math.floor(Math.random() * letters.length)]
      }
    }
  }
  
  return { grid, wordPositions }
}

export function WordSearchGame({ terms, levelName, onComplete, onBack }: WordSearchGameProps) {
  // Use first 6 terms for the word search
  const gameTerms = terms.slice(0, 6)
  const words = gameTerms.map((t) => t.english.toUpperCase().replace(/\s+/g, ""))
  
  const [{ grid, wordPositions }, setGridData] = useState(() => createGrid(words))
  const [selectedCells, setSelectedCells] = useState<number[][]>([])
  const [foundWords, setFoundWords] = useState<string[]>([])
  const [foundCells, setFoundCells] = useState<Set<string>>(new Set())
  const [isSelecting, setIsSelecting] = useState(false)
  const [timeElapsed, setTimeElapsed] = useState(0)
  const [gameComplete, setGameComplete] = useState(false)
  const [startCell, setStartCell] = useState<number[] | null>(null)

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

  const getCellsInLine = useCallback((start: number[], end: number[]): number[][] => {
    const [r1, c1] = start
    const [r2, c2] = end
    
    const dr = r2 - r1
    const dc = c2 - c1
    
    // Determine direction
    const stepR = dr === 0 ? 0 : dr > 0 ? 1 : -1
    const stepC = dc === 0 ? 0 : dc > 0 ? 1 : -1
    
    // Check if it's a valid line (horizontal, vertical, or diagonal)
    if (dr !== 0 && dc !== 0 && Math.abs(dr) !== Math.abs(dc)) {
      return [start]
    }
    
    const cells: number[][] = []
    let r = r1
    let c = c1
    const length = Math.max(Math.abs(dr), Math.abs(dc)) + 1
    
    for (let i = 0; i < length && i < 15; i++) {
      cells.push([r, c])
      r += stepR
      c += stepC
    }
    
    return cells
  }, [])

  const handleMouseDown = (row: number, col: number) => {
    if (gameComplete) return
    setIsSelecting(true)
    setStartCell([row, col])
    setSelectedCells([[row, col]])
  }

  const handleMouseEnter = (row: number, col: number) => {
    if (!isSelecting || !startCell || gameComplete) return
    const cells = getCellsInLine(startCell, [row, col])
    setSelectedCells(cells)
  }

  const handleMouseUp = () => {
    if (!isSelecting || gameComplete) {
      setIsSelecting(false)
      return
    }
    
    // Check if selected cells form a word
    const selectedWord = selectedCells.map(([r, c]) => grid[r][c]).join("")
    const reversedWord = [...selectedWord].reverse().join("")
    
    let matchedWord = ""
    if (words.includes(selectedWord) && !foundWords.includes(selectedWord)) {
      matchedWord = selectedWord
    } else if (words.includes(reversedWord) && !foundWords.includes(reversedWord)) {
      matchedWord = reversedWord
    }
    
    if (matchedWord) {
      setFoundWords((prev) => [...prev, matchedWord])
      setFoundCells((prev) => {
        const newSet = new Set(prev)
        selectedCells.forEach(([r, c]) => newSet.add(`${r}-${c}`))
        return newSet
      })
      
      // Check if game is complete
      if (foundWords.length + 1 === words.length) {
        setGameComplete(true)
        const xp = 30 + Math.max(0, 60 - timeElapsed) // Bonus for speed
        const learnedIds = gameTerms.map((t) => t.id)
        onComplete(xp, learnedIds, words.length, words.length)
      }
    }
    
    setIsSelecting(false)
    setSelectedCells([])
    setStartCell(null)
  }

  const resetGame = () => {
    setGridData(createGrid(words))
    setSelectedCells([])
    setFoundWords([])
    setFoundCells(new Set())
    setTimeElapsed(0)
    setGameComplete(false)
  }

  const isCellSelected = (row: number, col: number) => {
    return selectedCells.some(([r, c]) => r === row && c === col)
  }

  const isCellFound = (row: number, col: number) => {
    return foundCells.has(`${row}-${col}`)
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
              <Clock className="w-4 h-4 text-cyan-400" />
              <span className="text-white font-mono">{formatTime(timeElapsed)}</span>
            </div>
          </div>
        </div>

        {/* Title */}
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-white mb-1">Sopa de Letras</h1>
          <p className="text-slate-400">{levelName} - Encuentra los términos</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Word List */}
          <Card className="glass border-white/10 lg:order-1">
            <CardContent className="p-4">
              <h3 className="text-sm font-semibold text-slate-400 mb-3">Palabras a encontrar</h3>
              <div className="space-y-2">
                {gameTerms.map((term, index) => {
                  const word = words[index]
                  const found = foundWords.includes(word)
                  return (
                    <div
                      key={term.id}
                      className={cn(
                        "flex items-center gap-2 px-3 py-2 rounded-lg transition-all",
                        found ? "bg-emerald-500/20" : "bg-slate-800/50"
                      )}
                    >
                      {found ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <div className="w-4 h-4 rounded-full border-2 border-slate-600" />
                      )}
                      <span className={cn(
                        "font-medium",
                        found ? "text-emerald-400 line-through" : "text-white"
                      )}>
                        {term.english}
                      </span>
                    </div>
                  )
                })}
              </div>
              <div className="mt-4 pt-4 border-t border-white/10">
                <p className="text-xs text-slate-500">
                  {foundWords.length} de {words.length} encontradas
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Grid */}
          <Card className="glass border-white/10 lg:col-span-2 lg:order-2">
            <CardContent className="p-4">
              <div
                className="grid gap-1 select-none mx-auto"
                style={{ 
                  gridTemplateColumns: `repeat(${GRID_SIZE}, minmax(0, 1fr))`,
                  maxWidth: "480px"
                }}
                onMouseLeave={() => {
                  if (isSelecting) {
                    setIsSelecting(false)
                    setSelectedCells([])
                    setStartCell(null)
                  }
                }}
              >
                {grid.map((row, rowIndex) =>
                  row.map((cell, colIndex) => (
                    <div
                      key={`${rowIndex}-${colIndex}`}
                      className={cn(
                        "aspect-square flex items-center justify-center text-sm lg:text-base font-bold cursor-pointer rounded transition-all select-none",
                        isCellFound(rowIndex, colIndex)
                          ? "bg-emerald-500 text-white"
                          : isCellSelected(rowIndex, colIndex)
                            ? "bg-cyan-500 text-white"
                            : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                      )}
                      onMouseDown={() => handleMouseDown(rowIndex, colIndex)}
                      onMouseEnter={() => handleMouseEnter(rowIndex, colIndex)}
                      onMouseUp={handleMouseUp}
                    >
                      {cell}
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Game Complete Modal */}
        {gameComplete && (
          <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
            <Card className="glass border-white/10 max-w-md w-full animate-bounce-in">
              <CardContent className="p-6 text-center">
                <div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-br from-emerald-500/20 to-cyan-500/20 flex items-center justify-center mb-4">
                  <Trophy className="w-10 h-10 text-emerald-400" />
                </div>
                <h2 className="text-2xl font-bold text-white mb-2">¡Excelente!</h2>
                <p className="text-slate-400 mb-4">Encontraste todas las palabras</p>
                
                <div className="flex justify-center gap-6 mb-6">
                  <div className="text-center">
                    <div className="flex items-center justify-center gap-1 text-amber-400">
                      <Zap className="w-5 h-5" />
                      <span className="text-2xl font-bold">{30 + Math.max(0, 60 - timeElapsed)}</span>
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
                    className="flex-1 bg-gradient-to-r from-emerald-500 to-cyan-500"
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
