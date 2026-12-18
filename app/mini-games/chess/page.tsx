'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { Chess, type Square } from 'chess.js'

type Difficulty = 'easy' | 'medium' | 'hard'
type PromotionPiece = 'q' | 'r' | 'b' | 'n'
type LastMove = { from: Square; to: Square }
type EnginePhase = 'loading' | 'ready' | 'thinking' | 'error'

const LEVELS: Record<Difficulty, { title: string; detail: string; depth: number; skill: number }> = {
  easy: { title: 'آسان', detail: 'برای شروع و تمرین', depth: 7, skill: 4 },
  medium: { title: 'متوسط', detail: 'رقیب متعادل و جدی', depth: 11, skill: 12 },
  hard: { title: 'سخت', detail: 'چالش بیشتر برای بازیکنان باتجربه', depth: 15, skill: 20 },
}

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']
const GLYPHS: Record<string, string> = {
  wk: '♔', wq: '♕', wr: '♖', wb: '♗', wn: '♘', wp: '♙',
  bk: '♚', bq: '♛', br: '♜', bb: '♝', bn: '♞', bp: '♟',
}

export default function ChessPage() {
  const gameRef = useRef(new Chess())
  const workerRef = useRef<Worker | null>(null)
  const startedRef = useRef(false)
  const enginePhaseRef = useRef<EnginePhase>('loading')
  const cancelSearchRef = useRef(false)
  const searchPendingRef = useRef(false)
  const startSearchRef = useRef<(() => void) | null>(null)

  const [fen, setFen] = useState(gameRef.current.fen())
  const [difficulty, setDifficulty] = useState<Difficulty>('medium')
  const [started, setStarted] = useState(false)
  const [enginePhase, setEnginePhase] = useState<EnginePhase>('loading')
  const [engineError, setEngineError] = useState('')
  const [selected, setSelected] = useState<Square | null>(null)
  const [legalTargets, setLegalTargets] = useState<Square[]>([])
  const [lastMove, setLastMove] = useState<LastMove | null>(null)
  const [promotion, setPromotion] = useState<LastMove | null>(null)
  const [moveCount, setMoveCount] = useState(0)

  const game = gameRef.current
  const board = useMemo(() => {
    // Rebuild from FEN so React always renders the exact current game position.
    return new Chess(fen).board()
  }, [fen])

  const publishPosition = useCallback(() => {
    const current = gameRef.current
    const history = current.history({ verbose: true })
    const previous = history.at(-1)
    setFen(current.fen())
    setMoveCount(history.length)
    setLastMove(previous ? { from: previous.from, to: previous.to } : null)
    setSelected(null)
    setLegalTargets([])
  }, [])

  const setEngineState = useCallback((phase: EnginePhase, message = '') => {
    enginePhaseRef.current = phase
    setEnginePhase(phase)
    setEngineError(message)
  }, [])

  useEffect(() => {
    let worker: Worker

    try {
      worker = new Worker('/stockfish/stockfish-19-lite-single.js')
      workerRef.current = worker

      worker.onmessage = (event: MessageEvent) => {
        const line = String(event.data ?? '').trim()

        if (line === 'uciok') {
          worker.postMessage('isready')
          return
        }

        if (line === 'readyok') {
          if (enginePhaseRef.current === 'loading') setEngineState('ready')
          return
        }

        if (!line.startsWith('bestmove')) return

        // A stopped search still reports bestmove. Never apply that stale move.
        if (cancelSearchRef.current) {
          cancelSearchRef.current = false
          searchPendingRef.current = false
          if (startedRef.current && !gameRef.current.isGameOver()) {
            setEngineState('ready')
          }
          return
        }

        searchPendingRef.current = false
        const moveText = line.split(/\s+/)[1]

        if (!startedRef.current || !moveText || moveText === '(none)') {
          setEngineState('ready')
          return
        }

        const from = moveText.slice(0, 2) as Square
        const to = moveText.slice(2, 4) as Square
        const promote = (moveText[4] || 'q') as PromotionPiece

        try {
          const move = gameRef.current.move({ from, to, promotion: promote })
          if (move) publishPosition()
          setEngineState('ready')
        } catch {
          setEngineState('error', 'حرکت موتور معتبر نبود. یک بازی جدید شروع کن.')
        }
      }

      worker.onerror = () => {
        searchPendingRef.current = false
        setEngineState('error', 'بارگذاری موتور شطرنج ناموفق بود. فایل‌های Stockfish را در مسیر public/stockfish بررسی کن.')
      }

      worker.postMessage('uci')
    } catch {
      setEngineState('error', 'موتور شطرنج بارگذاری نشد. مسیر فایل Stockfish را بررسی کن.')
    }

    return () => {
      startedRef.current = false
      workerRef.current?.terminate()
      workerRef.current = null
      searchPendingRef.current = false
    }
  }, [publishPosition, setEngineState])

  const requestEngineMove = useCallback(() => {
    const worker = workerRef.current
    const current = gameRef.current

    if (
      !worker ||
      enginePhaseRef.current !== 'ready' ||
      !startedRef.current ||
      current.isGameOver() ||
      current.turn() !== 'b'
    ) return

    const level = LEVELS[difficulty]
    cancelSearchRef.current = false
    searchPendingRef.current = true
    setEngineState('thinking')
    worker.postMessage(`setoption name Skill Level value ${level.skill}`)
    worker.postMessage(`position fen ${current.fen()}`)
    worker.postMessage(`go depth ${level.depth}`)
  }, [difficulty, setEngineState])

  useEffect(() => {
    startSearchRef.current = requestEngineMove
  }, [requestEngineMove])

  const stopSearch = useCallback(() => {
    if (searchPendingRef.current && workerRef.current) {
      cancelSearchRef.current = true
      workerRef.current.postMessage('stop')
    }
  }, [])

  const startGame = () => {
    if (enginePhaseRef.current !== 'ready') return
    stopSearch()
    gameRef.current.reset()
    startedRef.current = true
    setStarted(true)
    setPromotion(null)
    publishPosition()
    setEngineState('ready')
  }

  const newGame = () => {
    stopSearch()
    startedRef.current = false
    gameRef.current.reset()
    setStarted(false)
    setPromotion(null)
    publishPosition()
    setEngineError('')
    // If Stockfish is still returning a cancelled search, keep the UI locked
    // until its bestmove arrives; otherwise a new search could overlap it.
    if (!searchPendingRef.current && enginePhaseRef.current !== 'error') {
      setEngineState('ready')
    }
  }

  const makePlayerMove = (from: Square, to: Square, promote: PromotionPiece = 'q') => {
    if (!startedRef.current || enginePhaseRef.current === 'thinking') return

    try {
      const move = gameRef.current.move({ from, to, promotion: promote })
      if (!move) return
      setPromotion(null)
      publishPosition()

      if (!gameRef.current.isGameOver()) {
        // The engine starts only after React has committed the player's position.
        window.setTimeout(() => startSearchRef.current?.(), 0)
      }
    } catch {
      // Illegal moves are ignored; the board remains unchanged.
    }
  }

  const chooseSquare = (square: Square) => {
    const current = gameRef.current
    if (
      !started ||
      enginePhase !== 'ready' ||
      current.isGameOver() ||
      current.turn() !== 'w' ||
      promotion
    ) return

    if (selected && legalTargets.includes(square)) {
      const piece = current.get(selected)
      if (piece?.type === 'p' && square[1] === '8') {
        setPromotion({ from: selected, to: square })
        return
      }
      makePlayerMove(selected, square)
      return
    }

    const piece = current.get(square)
    if (piece?.color === 'w') {
      const moves = current.moves({ square, verbose: true })
      setSelected(square)
      setLegalTargets(moves.map((move) => move.to))
    } else {
      setSelected(null)
      setLegalTargets([])
    }
  }

  const isCheckmate = started && game.isCheckmate()
  const isDraw = started && game.isDraw()
  const isCheck = started && game.isCheck() && !game.isGameOver()

  let notice = ''
  let noticeClass = ''
  if (isCheckmate) {
    notice = game.turn() === 'b' ? 'کیش و مات! شما برنده شدید.' : 'کیش و مات! هوش مصنوعی برنده شد.'
    noticeClass = 'border-rose-200 bg-rose-50 text-rose-800'
  } else if (isDraw) {
    notice = game.isStalemate() ? 'بازی پات شد؛ نتیجه مساوی است.' : 'بازی مساوی شد.'
    noticeClass = 'border-slate-200 bg-slate-100 text-slate-700'
  } else if (isCheck) {
    notice = game.turn() === 'w' ? 'کیش! شاه شما در خطر است.' : 'کیش! شاه هوش مصنوعی در خطر است.'
    noticeClass = 'border-amber-200 bg-amber-50 text-amber-800'
  }

  return (
    <main dir="rtl" className="min-h-screen bg-[#f5f7fb] px-4 py-7 text-slate-800 sm:px-6 lg:py-10">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-violet-200/35 blur-3xl" />
        <div className="absolute -bottom-40 -left-32 h-96 w-96 rounded-full bg-cyan-200/35 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-6xl">
        <header className="mb-7 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-bold text-violet-600">
              <span className="h-2 w-2 rounded-full bg-violet-500" />
              بازی‌های فکری
            </div>
            <h1 className="text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">شطرنج هوشمند</h1>
            <p className="mt-2 text-sm text-slate-500">مهارتت را در برابر یک رقیب هوشمند محک بزن.</p>
          </div>
          <Link href="/mini-games" className="rounded-2xl border border-white bg-white px-4 py-3 text-sm font-bold text-slate-600 shadow-sm transition hover:text-violet-700">
            بازگشت به بازی‌ها
          </Link>
        </header>

        {!started ? (
          <section className="mx-auto max-w-xl rounded-[30px] border border-white bg-white/90 p-6 shadow-[0_25px_80px_-35px_rgba(50,60,100,0.3)] sm:p-9">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-[22px] bg-violet-100 text-4xl text-violet-700">♟</div>
            <div className="text-center">
              <h2 className="text-2xl font-black text-slate-900">انتخاب سطح دشواری</h2>
              <p className="mt-2 text-sm leading-7 text-slate-500">سطح رقیب را انتخاب کن و بعد وارد میز بازی شو.</p>
            </div>

            <div className="mt-7 space-y-3">
              {(Object.keys(LEVELS) as Difficulty[]).map((key) => {
                const level = LEVELS[key]
                const active = difficulty === key
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setDifficulty(key)}
                    disabled={enginePhase !== 'ready'}
                    className={`flex w-full items-center justify-between rounded-2xl border p-4 text-right transition ${
                      active ? 'border-violet-300 bg-violet-50 ring-2 ring-violet-100' : 'border-slate-100 bg-white hover:border-violet-200'
                    } disabled:cursor-not-allowed disabled:opacity-60`}
                  >
                    <span>
                      <span className={`block font-extrabold ${active ? 'text-violet-700' : 'text-slate-700'}`}>{level.title}</span>
                      <span className="mt-1 block text-xs text-slate-400">{level.detail}</span>
                    </span>
                    {active && <span className="flex h-8 w-8 items-center justify-center rounded-full bg-violet-600 text-white">✓</span>}
                  </button>
                )
              })}
            </div>

            <button
              type="button"
              onClick={startGame}
              disabled={enginePhase !== 'ready'}
              className="mt-6 flex w-full items-center justify-center rounded-2xl bg-gradient-to-l from-violet-700 to-indigo-600 px-4 py-4 text-sm font-black text-white shadow-lg shadow-violet-200 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {enginePhase === 'ready' ? 'شروع بازی' : 'در انتظار آماده‌سازی موتور...'}
            </button>

            {enginePhase === 'loading' && <p className="mt-4 text-center text-xs text-amber-700">موتور شطرنج در حال بارگذاری است...</p>}
            {engineError && <p role="alert" className="mt-4 rounded-2xl border border-red-100 bg-red-50 p-4 text-sm leading-7 text-red-700">{engineError}</p>}
          </section>
        ) : (
          <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">
            <section className="rounded-[28px] border border-white bg-white/85 p-3 shadow-[0_20px_70px_-35px_rgba(50,60,100,0.25)] sm:p-5">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3 px-1">
                <div>
                  <div className="font-extrabold text-slate-800">میز بازی</div>
                  <div className="mt-1 text-xs text-slate-400">شما سفید · هوش مصنوعی سیاه</div>
                </div>
                <span className="rounded-full bg-violet-50 px-3 py-2 text-xs font-bold text-violet-700">سطح {LEVELS[difficulty].title}</span>
              </div>

              {notice && <div role="status" aria-live="polite" className={`mb-4 rounded-2xl border p-4 text-sm font-bold leading-7 ${noticeClass}`}>{notice}</div>}

              <div className="mx-auto max-w-[620px]">
                <div className="grid grid-cols-8 overflow-hidden rounded-2xl border-[5px] border-[#34445a] shadow-[0_15px_35px_-15px_rgba(15,23,42,0.35)]">
                  {board.map((row, rowIndex) =>
                    row.map((piece, colIndex) => {
                      const square = `${FILES[colIndex]}${8 - rowIndex}` as Square
                      const light = (rowIndex + colIndex) % 2 === 0
                      const isSelected = selected === square
                      const isTarget = legalTargets.includes(square)
                      const isLast = lastMove?.from === square || lastMove?.to === square
                      const kingChecked = piece?.type === 'k' && piece.color === game.turn() && game.isCheck()

                      return (
                        <button
                          key={square}
                          type="button"
                          onClick={() => chooseSquare(square)}
                          disabled={enginePhase !== 'ready' || game.isGameOver() || !!promotion}
                          aria-label={`خانه ${square}`}
                          className={`relative flex aspect-square select-none items-center justify-center transition-colors ${
                            light ? 'bg-[#e9edf2]' : 'bg-[#8298aa]'
                          } ${isLast ? 'after:absolute after:inset-0 after:bg-amber-300/30' : ''}
                          ${isSelected ? 'z-10 !bg-sky-200 ring-4 ring-inset ring-sky-500/80' : ''}
                          ${kingChecked ? '!bg-red-300' : ''} disabled:cursor-default`}
                        >
                          {colIndex === 0 && <span className={`absolute right-1 top-0.5 z-20 text-[9px] font-bold sm:text-xs ${light ? 'text-slate-500' : 'text-white'}`}>{8 - rowIndex}</span>}
                          {rowIndex === 7 && <span className={`absolute bottom-0.5 left-1 z-20 text-[9px] font-bold sm:text-xs ${light ? 'text-slate-500' : 'text-white'}`}>{FILES[colIndex]}</span>}
                          {isTarget && <span className={`absolute z-10 rounded-full ${piece ? 'inset-[5%] border-[4px] border-emerald-600/70' : 'h-[24%] w-[24%] bg-emerald-700/35'}`} />}
                          {piece && <span className={`relative z-[5] select-none text-[clamp(27px,6.3vw,58px)] leading-none ${piece.color === 'w' ? 'text-white [text-shadow:0_2px_2px_#344054,0_0_2px_#344054]' : 'text-[#263447] [text-shadow:0_1px_1px_rgba(255,255,255,0.35)]'}`}>{GLYPHS[`${piece.color}${piece.type}`]}</span>}
                        </button>
                      )
                    }),
                  )}
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                <div className="text-sm text-slate-500">حرکت شماره {Math.floor(moveCount / 2) + 1}</div>
                <button type="button" onClick={newGame} className="rounded-xl bg-violet-600 px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-violet-200 transition hover:bg-violet-700">بازی جدید</button>
              </div>
            </section>

            <aside className="space-y-4">
              <section className="rounded-[24px] border border-white bg-white/85 p-5 shadow-sm">
                <div className="text-xs text-slate-400">سطح انتخاب‌شده</div>
                <div className="mt-1 font-extrabold text-slate-800">{LEVELS[difficulty].title}</div>
                <p className="mt-3 text-xs leading-6 text-slate-500">{LEVELS[difficulty].detail}</p>
              </section>
            </aside>
          </div>
        )}
      </div>

      {promotion && started && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-[26px] border border-white bg-white p-6 shadow-2xl">
            <h2 className="text-center text-lg font-black text-slate-800">ارتقای سرباز</h2>
            <p className="mt-2 text-center text-sm text-slate-500">مهره مورد نظرت را انتخاب کن.</p>
            <div className="mt-5 grid grid-cols-4 gap-2">
              {([['q', 'وزیر'], ['r', 'رخ'], ['b', 'فیل'], ['n', 'اسب']] as [PromotionPiece, string][]).map(([piece, label]) => (
                <button key={piece} type="button" onClick={() => makePlayerMove(promotion.from, promotion.to, piece)} className="rounded-2xl border border-slate-100 bg-slate-50 p-3 transition hover:border-violet-300 hover:bg-violet-50">
                  <span className="block text-4xl text-slate-800">{GLYPHS[`w${piece}`]}</span>
                  <span className="mt-2 block text-xs font-bold text-slate-600">{label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </main>
  )
}
