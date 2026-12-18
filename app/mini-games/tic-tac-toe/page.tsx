
'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'

type Player = 'X' | 'O'
type Cell = Player | null
type Board = Cell[]

type Score = {
  player: number
  robot: number
  draw: number
}

const WIN_LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
]

const MOVE_ORDER = [4, 0, 2, 6, 8, 1, 3, 5, 7]

function getWinner(board: Board): Player | null {
  for (const [a, b, c] of WIN_LINES) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return board[a]
    }
  }

  return null
}

function getWinningLine(board: Board): number[] {
  for (const line of WIN_LINES) {
    const [a, b, c] = line

    if (
      board[a] &&
      board[a] === board[b] &&
      board[a] === board[c]
    ) {
      return line
    }
  }

  return []
}

function minimax(
  board: Board,
  maximizing: boolean,
  depth: number
): number {
  const winner = getWinner(board)

  if (winner === 'O') return 10 - depth
  if (winner === 'X') return depth - 10
  if (board.every(Boolean)) return 0

  let bestScore = maximizing ? -Infinity : Infinity

  for (const index of MOVE_ORDER) {
    if (board[index] !== null) continue

    const nextBoard = [...board]
    nextBoard[index] = maximizing ? 'O' : 'X'

    const score = minimax(nextBoard, !maximizing, depth + 1)

    bestScore = maximizing
      ? Math.max(bestScore, score)
      : Math.min(bestScore, score)
  }

  return bestScore
}

function getBestMove(board: Board): number {
  let bestScore = -Infinity
  let bestMove = -1

  for (const index of MOVE_ORDER) {
    if (board[index] !== null) continue

    const nextBoard = [...board]
    nextBoard[index] = 'O'

    const score = minimax(nextBoard, false, 1)

    if (score > bestScore) {
      bestScore = score
      bestMove = index
    }
  }

  return bestMove
}

function Mark({
  value,
  small = false,
}: {
  value: Player
  small?: boolean
}) {
  if (value === 'X') {
    return (
      <svg
        viewBox="0 0 64 64"
        className={small ? 'h-6 w-6' : 'h-14 w-14 sm:h-16 sm:w-16'}
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M17 17L47 47M47 17L17 47"
          stroke="currentColor"
          strokeWidth="8"
          strokeLinecap="round"
        />
      </svg>
    )
  }

  return (
    <svg
      viewBox="0 0 64 64"
      className={small ? 'h-6 w-6' : 'h-14 w-14 sm:h-16 sm:w-16'}
      fill="none"
      aria-hidden="true"
    >
      <circle
        cx="32"
        cy="32"
        r="17"
        stroke="currentColor"
        strokeWidth="8"
      />
    </svg>
  )
}

function Sparkle({ className }: { className: string }) {
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute h-2 w-2 rotate-45 rounded-sm bg-amber-400 ${className}`}
    />
  )
}

export default function TicTacToePage() {
  const [board, setBoard] = useState<Board>(() => Array(9).fill(null))
  const [turn, setTurn] = useState<Player>('X')
  const [score, setScore] = useState<Score>({
    player: 0,
    robot: 0,
    draw: 0,
  })
  const [roundId, setRoundId] = useState(0)

  const countedRound = useRef(-1)

  const winner = getWinner(board)
  const isDraw = !winner && board.every(Boolean)
  const isFinished = Boolean(winner || isDraw)
  const winningLine = winner ? getWinningLine(board) : []

  useEffect(() => {
    if (turn !== 'O' || isFinished) return

    const timer = window.setTimeout(() => {
      const move = getBestMove(board)

      if (move === -1) {
        setTurn('X')
        return
      }

      setBoard((currentBoard) => {
        if (currentBoard[move] !== null) return currentBoard

        const nextBoard = [...currentBoard]
        nextBoard[move] = 'O'
        return nextBoard
      })

      setTurn('X')
    }, 650)

    return () => window.clearTimeout(timer)
  }, [turn, board, isFinished])

  useEffect(() => {
    if (!isFinished || countedRound.current === roundId) return

    countedRound.current = roundId

    setScore((current) => {
      if (winner === 'X') {
        return { ...current, player: current.player + 1 }
      }

      if (winner === 'O') {
        return { ...current, robot: current.robot + 1 }
      }

      return { ...current, draw: current.draw + 1 }
    })
  }, [isFinished, roundId, winner])

  useEffect(() => {
  if (!isFinished) return

  const timer = window.setTimeout(() => {
    setBoard(Array(9).fill(null))
    setTurn('X')
    setRoundId((current) => current + 1)
  }, 2000)

  return () => window.clearTimeout(timer)
}, [isFinished])

  function handleMove(index: number) {
    if (
      turn !== 'X' ||
      board[index] !== null ||
      isFinished
    ) {
      return
    }

    const nextBoard = [...board]
    nextBoard[index] = 'X'

    setBoard(nextBoard)

    if (getWinner(nextBoard) || nextBoard.every(Boolean)) {
      return
    }

    setTurn('O')
  }
  
  function resetScore() {
    setScore({
      player: 0,
      robot: 0,
      draw: 0,
    })
  }

  const status = winner
    ? winner === 'X'
      ? 'این دور را بردی!'
      : 'ربات این دور را برد!'
    : isDraw
      ? 'بازی مساوی شد!'
      : turn === 'X'
        ? 'نوبت توست'
        : 'ربات در حال فکر کردن است'

  const description = winner
    ? winner === 'X'
      ? 'یک نتیجه عالی! آماده‌ای دور بعدی را شروع کنی؟'
      : 'ربات این بار بهتر عمل کرد. دوباره شانس خودت را امتحان کن.'
    : isDraw
      ? 'بازی بدون برنده تمام شد. نتیجه خوبی مقابل ربات است!'
      : turn === 'X'
        ? 'یکی از خانه‌های خالی را انتخاب کن.'
        : 'هوش مصنوعی در حال محاسبه بهترین حرکت است.'

  const statusStyle = winner === 'X'
    ? 'border-teal-200 bg-teal-50'
    : winner === 'O'
      ? 'border-amber-200 bg-amber-50'
      : isDraw
        ? 'border-indigo-100 bg-indigo-50'
        : 'border-slate-200 bg-white'

  return (
    <main
      dir="rtl"
      className="relative min-h-screen overflow-hidden bg-[#F5F8FC] px-4 py-6 text-slate-800 sm:px-6 sm:py-9"
    >
      <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-teal-300/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -left-32 h-96 w-96 rounded-full bg-indigo-300/20 blur-3xl" />

      <div className="relative mx-auto max-w-3xl">
        <div className="flex items-center justify-between gap-3">
          <Link
            href="/mini-games"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white/80 px-4 py-2.5 text-sm font-semibold text-slate-600 shadow-sm transition hover:border-teal-200 hover:text-teal-700"
          >
            <span aria-hidden="true">→</span>
            بازگشت به بازی‌ها
          </Link>

          <span className="rounded-xl border border-teal-200 bg-teal-50 px-3 py-2 text-xs font-extrabold text-teal-700">
            دوز هوشمند
          </span>
        </div>

        <header className="mb-7 mt-9 text-center">
          <div className="relative mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-[26px] border border-teal-100 bg-white text-teal-600 shadow-[0_10px_35px_rgba(13,148,136,0.12)]">
            <Mark value="X" small />
            <span className="mx-1 text-xl font-black text-slate-300">/</span>
            <span className="text-amber-500">
              <Mark value="O" small />
            </span>
            <Sparkle className="-right-1 top-1" />
            <Sparkle className="-bottom-1 left-1" />
          </div>

          <h1 className="text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">
            دوز هوشمند
          </h1>

          <p className="mt-3 text-sm leading-7 text-slate-500">
            تو در برابر هوش مصنوعی؛ سه علامت پشت سر هم را کامل کن.
          </p>
        </header>

        <section className="rounded-[30px] border border-slate-200/80 bg-white p-4 shadow-[0_15px_55px_rgba(15,23,42,0.07)] sm:p-7">
          <div className="mb-5 grid grid-cols-3 gap-2.5 sm:gap-3">
            <div className="rounded-2xl border border-teal-100 bg-gradient-to-br from-teal-50 to-white p-3 text-center sm:p-4">
              <div className="flex items-center justify-center gap-1.5 text-xs font-bold text-teal-700">
                <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-teal-100 text-teal-700">
                  <Mark value="X" small />
                </span>
                تو
              </div>
              <div className="mt-2 text-3xl font-black tabular-nums text-teal-700">
                {score.player}
              </div>
              <div className="mt-1 text-[10px] font-medium text-teal-600/70">
                بردها
              </div>
            </div>

            <div className="rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-white p-3 text-center sm:p-4">
              <div className="flex items-center justify-center gap-1.5 text-xs font-bold text-indigo-700">
                <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-indigo-100 text-indigo-600">
                  =
                </span>
                مساوی
              </div>
              <div className="mt-2 text-3xl font-black tabular-nums text-indigo-700">
                {score.draw}
              </div>
              <div className="mt-1 text-[10px] font-medium text-indigo-600/70">
                نتیجه برابر
              </div>
            </div>

            <div className="rounded-2xl border border-amber-100 bg-gradient-to-br from-amber-50 to-white p-3 text-center sm:p-4">
              <div className="flex items-center justify-center gap-1.5 text-xs font-bold text-amber-700">
                <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-amber-100 text-amber-600">
                  <Mark value="O" small />
                </span>
                ربات
              </div>
              <div className="mt-2 text-3xl font-black tabular-nums text-amber-600">
                {score.robot}
              </div>
              <div className="mt-1 text-[10px] font-medium text-amber-600/70">
                بردها
              </div>
            </div>
          </div>

          <div className="mb-5 grid grid-cols-2 gap-2">
            <div
              className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-3 text-xs font-bold transition ${
                turn === 'X' && !isFinished
                  ? 'border-teal-200 bg-teal-50 text-teal-700 shadow-sm'
                  : 'border-slate-100 bg-slate-50 text-slate-400'
              }`}
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white text-teal-600 shadow-sm">
                <Mark value="X" small />
              </span>
              نوبت تو
              {turn === 'X' && !isFinished && (
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-teal-500" />
              )}
            </div>

            <div
              className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-3 text-xs font-bold transition ${
                turn === 'O' && !isFinished
                  ? 'border-amber-200 bg-amber-50 text-amber-700 shadow-sm'
                  : 'border-slate-100 bg-slate-50 text-slate-400'
              }`}
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white text-amber-500 shadow-sm">
                <Mark value="O" small />
              </span>
              نوبت ربات
              {turn === 'O' && !isFinished && (
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-amber-500" />
              )}
            </div>
          </div>

          <div
            aria-live="polite"
            className={`mb-5 rounded-2xl border p-4 text-center transition-colors duration-300 ${statusStyle}`}
          >
            <div className="text-lg font-black text-slate-800">
              {status}
            </div>
            <p className="mt-1 text-xs leading-6 text-slate-500">
              {description}
            </p>
          </div>

          <div className="mx-auto grid w-full max-w-[410px] grid-cols-3 gap-2.5 sm:gap-3">
            {board.map((cell, index) => {
              const isWinningCell = winningLine.includes(index)

              return (
                <button
                  key={index}
                  type="button"
                  onClick={() => handleMove(index)}
                  disabled={cell !== null || turn !== 'X' || isFinished}
                  aria-label={
                    cell
                      ? `خانه ${index + 1}: ${cell}`
                      : `انتخاب خانه ${index + 1}`
                  }
                  className={`group relative flex aspect-square items-center justify-center overflow-hidden rounded-[22px] border transition duration-200 sm:rounded-[26px] ${
                    isWinningCell
                      ? 'scale-[0.97] border-teal-300 bg-gradient-to-br from-teal-100 to-emerald-50 shadow-[inset_0_0_25px_rgba(13,148,136,0.10)]'
                      : cell === 'X'
                        ? 'border-teal-100 bg-gradient-to-br from-teal-50 to-white shadow-sm'
                        : cell === 'O'
                          ? 'border-amber-100 bg-gradient-to-br from-amber-50 to-white shadow-sm'
                          : 'border-slate-200 bg-slate-50/80 hover:border-teal-200 hover:bg-teal-50/60'
                  } ${
                    !cell && turn === 'X' && !isFinished
                      ? 'cursor-pointer active:scale-95'
                      : 'cursor-default'
                  }`}
                >
                  {!cell && turn === 'X' && !isFinished && (
                    <span className="absolute inset-0 flex items-center justify-center text-4xl font-light text-teal-300 opacity-0 transition group-hover:opacity-30">
                      ×
                    </span>
                  )}

                  {cell === 'X' && (
                    <span className="animate-[mark-in_220ms_ease-out] text-teal-600">
                      <Mark value="X" />
                    </span>
                  )}

                  {cell === 'O' && (
                    <span className="animate-[mark-in_220ms_ease-out] text-amber-500">
                      <Mark value="O" />
                    </span>
                  )}

                  {isWinningCell && (
                    <span className="pointer-events-none absolute inset-0 rounded-[22px] ring-2 ring-inset ring-teal-400/50 sm:rounded-[26px]" />
                  )}
                </button>
              )
            })}
          </div>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
  <button
    type="button"
    onClick={resetScore}
    className="flex-1 rounded-2xl border border-slate-200 bg-white px-5 py-4 text-sm font-bold text-slate-500 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 active:scale-[0.98]"
  >
    پاک کردن امتیازها
  </button>
</div>
        </section>

        <section className="mt-5 rounded-[26px] border border-slate-200/80 bg-white/80 p-5 shadow-sm sm:p-6">
          <h2 className="mb-4 flex items-center gap-2 text-sm font-black text-slate-800">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              ?
            </span>
            راهنمای بازی
          </h2>

          <div className="grid gap-4 text-xs leading-7 text-slate-500 sm:grid-cols-2">
            <p>
              <span className="font-black text-teal-700">X</span>
              {' '}علامت توست؛ اولین حرکت را تو انجام می‌دهی.
            </p>
            <p>
              <span className="font-black text-amber-600">O</span>
              {' '}علامت ربات است؛ بعد از حرکت تو بازی می‌کند.
            </p>
            <p>
              سه علامت یکسان در یک ردیف، ستون یا قطر برنده می‌شود.
            </p>
            <p>
              اگر همه خانه‌ها پر شوند و برنده‌ای نباشد، بازی مساوی است.
            </p>
          </div>

          <div className="mt-5 rounded-2xl border border-indigo-100 bg-indigo-50/70 p-4">
            <div className="flex items-center gap-2 text-xs font-black text-indigo-800">
              <span aria-hidden="true">✦</span>
              چالش هوش مصنوعی
            </div>
            <p className="mt-1 text-xs leading-6 text-indigo-700/75">
              ربات از الگوریتم Minimax استفاده می‌کند و بهترین حرکت ممکن را
              انتخاب می‌کند. می‌توانی مساوی کنی، اما شکست‌دادن آن ممکن نیست!
            </p>
          </div>
        </section>

        <footer className="pb-5 pt-8 text-center text-xs text-slate-400">
          تکلیف من · بازی کن و ذهنت را به چالش بکش
        </footer>
      </div>

      <style jsx>{`
        @keyframes mark-in {
          0% {
            opacity: 0;
            transform: scale(0.55) rotate(-12deg);
          }
          70% {
            opacity: 1;
            transform: scale(1.12) rotate(3deg);
          }
          100% {
            opacity: 1;
            transform: scale(1) rotate(0);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          :global(*) {
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            scroll-behavior: auto !important;
            transition-duration: 0.01ms !important;
          }
        }
      `}</style>
    </main>
  )
}
