"use client"

import { useState, useEffect, useRef } from "react"
import { ChevronLeft, Trophy, Zap, Clock, CheckCircle2, RotateCcw, HelpCircle, Lightbulb } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import type { Term } from "@/lib/terms-data"

interface CrosswordGameProps {
  terms: Term[]
  subjectId: string
  levelId: number
  levelName: string
  onComplete: (xp: number, learnedTerms: string[], correct: number, total: number) => void
  onBack: () => void
}

interface Clue {
  term: Term
  direction: "across" | "down"
  startRow: number
  startCol: number
  number: number
}

interface Cell {
  letter: string
  input: string
  isStart: boolean
  clueNumber?: number
  acrossClue?: number
  downClue?: number
  row: number
  col: number
}

function generateCrossword(terms: Term[]): { grid: (Cell | null)[][]; clues: Clue[]; gridSize: number } {
  // Use first 5 terms for simplicity
  const selectedTerms = terms.slice(0, 5).map(t => ({
    ...t,
    word: t.english.toUpperCase().replace(/\s+/g, "")
  }))
  
  // Sort by length (longest first)
  selectedTerms.sort((a, b) => b.word.length - a.word.length)
  
  const gridSize = 12
  const grid: (Cell | null)[][] = Array(gridSize).fill(null).map((_, row) => 
    Array(gridSize).fill(null).map((_, col) => null)
  )
  
  const clues: Clue[] = []
  let clueNumber = 1
  
  // Place first word horizontally in the middle
  const firstWord = selectedTerms[0]
  const firstRow = Math.floor(gridSize / 2)
  const firstCol = Math.floor((gridSize - firstWord.word.length) / 2)
  
  for (let i = 0; i < firstWord.word.length; i++) {
    grid[firstRow][firstCol + i] = {
      letter: firstWord.word[i],
      input: "",
      isStart: i === 0,
      clueNumber: i === 0 ? clueNumber : undefined,
      acrossClue: clueNumber,
      row: firstRow,
      col: firstCol + i,
    }
  }
  
  clues.push({
    term: firstWord,
    direction: "across",
    startRow: firstRow,
    startCol: firstCol,
    number: clueNumber,
  })
  clueNumber++
  
  // Try to place remaining words
  for (let i = 1; i < selectedTerms.length; i++) {
    const term = selectedTerms[i]
    let placed = false
    
    // Try to intersect with existing words
    for (let r = 0; r < gridSize && !placed; r++) {
      for (let c = 0; c < gridSize && !placed; c++) {
        if (grid[r][c]) {
          const existingLetter = grid[r][c]!.letter
          const letterIndex = term.word.indexOf(existingLetter)
          
          if (letterIndex !== -1) {
            // Try vertical placement
            const startRow = r - letterIndex
            const endRow = startRow + term.word.length
            
            if (startRow >= 0 && endRow <= gridSize) {
              let canPlace = true
              
              // Check if space is available
              for (let j = 0; j < term.word.length && canPlace; j++) {
                const checkRow = startRow + j
                const cell = grid[checkRow][c]
                
                if (cell && cell.letter !== term.word[j]) {
                  canPlace = false
                }
                
                // Check adjacent cells (left and right) for non-intersection rows
                if (canPlace && checkRow !== r) {
                  if (c > 0 && grid[checkRow][c - 1]) canPlace = false
                  if (c < gridSize - 1 && grid[checkRow][c + 1]) canPlace = false
                }
                
                // Check cell above start
                if (canPlace && j === 0 && startRow > 0 && grid[startRow - 1][c]) {
                  canPlace = false
                }
                
                // Check cell below end
                if (canPlace && j === term.word.length - 1 && endRow < gridSize && grid[endRow][c]) {
                  canPlace = false
                }
              }
              
              if (canPlace) {
                const needsNewNumber = !grid[startRow][c]
                const thisClueNumber = needsNewNumber ? clueNumber : grid[startRow][c]!.clueNumber || clueNumber
                
                for (let j = 0; j < term.word.length; j++) {
                  const row = startRow + j
                  if (!grid[row][c]) {
                    grid[row][c] = {
                      letter: term.word[j],
                      input: "",
                      isStart: j === 0,
                      clueNumber: j === 0 ? thisClueNumber : undefined,
                      downClue: thisClueNumber,
                      row,
                      col: c,
                    }
                  } else {
                    grid[row][c]!.downClue = thisClueNumber
                    if (j === 0) {
                      grid[row][c]!.isStart = true
                      grid[row][c]!.clueNumber = grid[row][c]!.clueNumber || thisClueNumber
                    }
                  }
                }
                
                clues.push({
                  term,
                  direction: "down",
                  startRow,
                  startCol: c,
                  number: thisClueNumber,
                })
                
                if (needsNewNumber) clueNumber++
                placed = true
              }
            }
          }
        }
      }
    }
    
    // If couldn't intersect, place independently
    if (!placed) {
      // Find empty row
      for (let r = 1; r < gridSize - 1 && !placed; r++) {
        const isRowEmpty = grid[r].every(cell => !cell)
        const prevRowEmpty = grid[r - 1].every(cell => !cell)
        const nextRowEmpty = grid[r + 1].every(cell => !cell)
        
        if (isRowEmpty && prevRowEmpty && nextRowEmpty && term.word.length <= gridSize - 2) {
          const startCol = 1
          for (let j = 0; j < term.word.length; j++) {
            grid[r][startCol + j] = {
              letter: term.word[j],
              input: "",
              isStart: j === 0,
              clueNumber: j === 0 ? clueNumber : undefined,
              acrossClue: clueNumber,
              row: r,
              col: startCol + j,
            }
          }
          
          clues.push({
            term,
            direction: "across",
            startRow: r,
            startCol,
            number: clueNumber,
          })
          clueNumber++
          placed = true
        }
      }
    }
  }
  
  return { grid, clues, gridSize }
}

export function CrosswordGame({ terms, levelName, onComplete, onBack }: CrosswordGameProps) {
  const [{ grid, clues, gridSize }, setCrosswordData] = useState(() => generateCrossword(terms))
  const [selectedCell, setSelectedCell] = useState<{ row: number; col: number } | null>(null)
  const [selectedClue, setSelectedClue] = useState<Clue | null>(null)
  const [timeElapsed, setTimeElapsed] = useState(0)
  const [gameComplete, setGameComplete] = useState(false)
  const [hintsUsed, setHintsUsed] = useState(0)
  const inputRefs = useRef<Map<string, HTMLInputElement>>(new Map())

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

  const handleCellClick = (row: number, col: number) => {
    const cell = grid[row][col]
    if (!cell) return
    
    setSelectedCell({ row, col })
    
    // Select the clue
    if (cell.acrossClue) {
      const clue = clues.find(c => c.number === cell.acrossClue && c.direction === "across")
      if (clue) setSelectedClue(clue)
    } else if (cell.downClue) {
      const clue = clues.find(c => c.number === cell.downClue && c.direction === "down")
      if (clue) setSelectedClue(clue)
    }
    
    // Focus the input
    const ref = inputRefs.current.get(`${row}-${col}`)
    if (ref) ref.focus()
  }

  const handleInput = (row: number, col: number, value: string) => {
    const letter = value.toUpperCase().slice(-1)
    
    const newGrid = grid.map(r => r.map(c => c ? { ...c } : null))
    if (newGrid[row][col]) {
      newGrid[row][col]!.input = letter
    }
    
    setCrosswordData(prev => ({ ...prev, grid: newGrid }))
    
    // Move to next cell
    if (letter && selectedClue) {
      const nextRow = selectedClue.direction === "down" ? row + 1 : row
      const nextCol = selectedClue.direction === "across" ? col + 1 : col
      
      if (nextRow < gridSize && nextCol < gridSize && newGrid[nextRow][nextCol]) {
        setSelectedCell({ row: nextRow, col: nextCol })
        const ref = inputRefs.current.get(`${nextRow}-${nextCol}`)
        if (ref) ref.focus()
      }
    }
    
    // Check if complete
    checkCompletion(newGrid)
  }

  const handleKeyDown = (e: React.KeyboardEvent, row: number, col: number) => {
    if (e.key === "Backspace" && !grid[row][col]?.input) {
      // Move to previous cell
      if (selectedClue) {
        const prevRow = selectedClue.direction === "down" ? row - 1 : row
        const prevCol = selectedClue.direction === "across" ? col - 1 : col
        
        if (prevRow >= 0 && prevCol >= 0 && grid[prevRow][prevCol]) {
          setSelectedCell({ row: prevRow, col: prevCol })
          const ref = inputRefs.current.get(`${prevRow}-${prevCol}`)
          if (ref) ref.focus()
        }
      }
    }
  }

  const checkCompletion = (currentGrid: (Cell | null)[][]) => {
    let allCorrect = true
    let filledCells = 0
    let correctCells = 0
    
    for (const row of currentGrid) {
      for (const cell of row) {
        if (cell) {
          filledCells++
          if (cell.input === cell.letter) {
            correctCells++
          } else if (cell.input) {
            allCorrect = false
          } else {
            allCorrect = false
          }
        }
      }
    }
    
    if (allCorrect && filledCells > 0 && correctCells === filledCells) {
      setGameComplete(true)
      const xp = Math.max(10, 35 - hintsUsed * 5 + Math.max(0, 120 - timeElapsed) * 0.25)
      const learnedIds = clues.map(c => c.term.id)
      onComplete(Math.round(xp), learnedIds, clues.length, clues.length)
    }
  }

  const useHint = () => {
    if (!selectedCell) return
    
    const cell = grid[selectedCell.row][selectedCell.col]
    if (!cell || cell.input === cell.letter) return
    
    const newGrid = grid.map(r => r.map(c => c ? { ...c } : null))
    newGrid[selectedCell.row][selectedCell.col]!.input = cell.letter
    
    setCrosswordData(prev => ({ ...prev, grid: newGrid }))
    setHintsUsed(h => h + 1)
    
    checkCompletion(newGrid)
  }

  const resetGame = () => {
    setCrosswordData(generateCrossword(terms))
    setSelectedCell(null)
    setSelectedClue(null)
    setTimeElapsed(0)
    setGameComplete(false)
    setHintsUsed(0)
  }

  const acrossClues = clues.filter(c => c.direction === "across").sort((a, b) => a.number - b.number)
  const downClues = clues.filter(c => c.direction === "down").sort((a, b) => a.number - b.number)

  return (
    <div className="min-h-screen bg-[#0a0a0f] p-4 lg:p-8">
      <div className="max-w-6xl mx-auto">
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
            <Button
              variant="outline"
              size="sm"
              onClick={useHint}
              disabled={!selectedCell || gameComplete}
              className="border-amber-500/30 text-amber-400 hover:bg-amber-500/10"
            >
              <Lightbulb className="w-4 h-4 mr-1" />
              Pista ({hintsUsed})
            </Button>
          </div>
        </div>

        {/* Title */}
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-white mb-1">Crucigrama</h1>
          <p className="text-slate-400">{levelName} - Completa con los términos</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Grid */}
          <div className="lg:col-span-2">
            <Card className="glass border-white/10">
              <CardContent className="p-4 overflow-x-auto">
                <div
                  className="grid gap-0.5 mx-auto"
                  style={{
                    gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))`,
                    maxWidth: "500px",
                  }}
                >
                  {grid.map((row, rowIndex) =>
                    row.map((cell, colIndex) => (
                      <div
                        key={`${rowIndex}-${colIndex}`}
                        className={cn(
                          "aspect-square relative",
                          cell ? "cursor-pointer" : ""
                        )}
                        onClick={() => cell && handleCellClick(rowIndex, colIndex)}
                      >
                        {cell ? (
                          <div
                            className={cn(
                              "w-full h-full border transition-all",
                              selectedCell?.row === rowIndex && selectedCell?.col === colIndex
                                ? "border-cyan-500 bg-cyan-500/20"
                                : selectedClue &&
                                  ((selectedClue.direction === "across" && cell.acrossClue === selectedClue.number) ||
                                    (selectedClue.direction === "down" && cell.downClue === selectedClue.number))
                                  ? "border-cyan-500/50 bg-cyan-500/10"
                                  : "border-slate-600 bg-slate-800",
                              cell.input === cell.letter && "bg-emerald-500/20 border-emerald-500/50"
                            )}
                          >
                            {cell.clueNumber && (
                              <span className="absolute top-0 left-0.5 text-[8px] text-slate-400">
                                {cell.clueNumber}
                              </span>
                            )}
                            <input
                              ref={(el) => {
                                if (el) inputRefs.current.set(`${rowIndex}-${colIndex}`, el)
                              }}
                              type="text"
                              maxLength={1}
                              value={cell.input}
                              onChange={(e) => handleInput(rowIndex, colIndex, e.target.value)}
                              onKeyDown={(e) => handleKeyDown(e, rowIndex, colIndex)}
                              className="w-full h-full bg-transparent text-center text-white font-bold text-lg uppercase focus:outline-none"
                              disabled={gameComplete}
                            />
                          </div>
                        ) : (
                          <div className="w-full h-full bg-[#0a0a0f]" />
                        )}
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Clues */}
          <div className="space-y-4">
            <Card className="glass border-white/10">
              <CardContent className="p-4">
                <h3 className="text-sm font-semibold text-slate-400 mb-3 flex items-center gap-2">
                  <span className="w-5 h-5 rounded bg-cyan-500/20 flex items-center justify-center text-xs text-cyan-400">→</span>
                  Horizontal
                </h3>
                <div className="space-y-2">
                  {acrossClues.map((clue) => (
                    <button
                      key={`across-${clue.number}`}
                      onClick={() => {
                        setSelectedClue(clue)
                        setSelectedCell({ row: clue.startRow, col: clue.startCol })
                        const ref = inputRefs.current.get(`${clue.startRow}-${clue.startCol}`)
                        if (ref) ref.focus()
                      }}
                      className={cn(
                        "w-full text-left p-2 rounded-lg transition-all text-sm",
                        selectedClue?.number === clue.number && selectedClue?.direction === "across"
                          ? "bg-cyan-500/20 text-cyan-400"
                          : "bg-slate-800/50 text-slate-300 hover:bg-slate-800"
                      )}
                    >
                      <span className="font-bold mr-2">{clue.number}.</span>
                      {clue.term.definition.length > 50 
                        ? clue.term.definition.slice(0, 50) + "..."
                        : clue.term.definition}
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="glass border-white/10">
              <CardContent className="p-4">
                <h3 className="text-sm font-semibold text-slate-400 mb-3 flex items-center gap-2">
                  <span className="w-5 h-5 rounded bg-purple-500/20 flex items-center justify-center text-xs text-purple-400">↓</span>
                  Vertical
                </h3>
                <div className="space-y-2">
                  {downClues.map((clue) => (
                    <button
                      key={`down-${clue.number}`}
                      onClick={() => {
                        setSelectedClue(clue)
                        setSelectedCell({ row: clue.startRow, col: clue.startCol })
                        const ref = inputRefs.current.get(`${clue.startRow}-${clue.startCol}`)
                        if (ref) ref.focus()
                      }}
                      className={cn(
                        "w-full text-left p-2 rounded-lg transition-all text-sm",
                        selectedClue?.number === clue.number && selectedClue?.direction === "down"
                          ? "bg-purple-500/20 text-purple-400"
                          : "bg-slate-800/50 text-slate-300 hover:bg-slate-800"
                      )}
                    >
                      <span className="font-bold mr-2">{clue.number}.</span>
                      {clue.term.definition.length > 50 
                        ? clue.term.definition.slice(0, 50) + "..."
                        : clue.term.definition}
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Game Complete Modal */}
        {gameComplete && (
          <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
            <Card className="glass border-white/10 max-w-md w-full animate-bounce-in">
              <CardContent className="p-6 text-center">
                <div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-br from-rose-500/20 to-amber-500/20 flex items-center justify-center mb-4">
                  <Trophy className="w-10 h-10 text-rose-400" />
                </div>
                <h2 className="text-2xl font-bold text-white mb-2">¡Crucigrama Completado!</h2>
                <p className="text-slate-400 mb-4">Resolviste todas las pistas</p>
                
                <div className="flex justify-center gap-6 mb-6">
                  <div className="text-center">
                    <div className="flex items-center justify-center gap-1 text-amber-400">
                      <Zap className="w-5 h-5" />
                      <span className="text-2xl font-bold">
                        {Math.round(Math.max(10, 35 - hintsUsed * 5 + Math.max(0, 120 - timeElapsed) * 0.25))}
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
                  <div className="text-center">
                    <div className="flex items-center justify-center gap-1 text-purple-400">
                      <Lightbulb className="w-5 h-5" />
                      <span className="text-2xl font-bold">{hintsUsed}</span>
                    </div>
                    <p className="text-xs text-slate-500">Pistas</p>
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
                    className="flex-1 bg-gradient-to-r from-rose-500 to-amber-500"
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
