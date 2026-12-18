
import Link from 'next/link'

function GameIcon() {
  return (
    <svg viewBox="0 0 100 100" fill="none" className="h-16 w-16" aria-hidden="true">
      <defs>
        <linearGradient id="ticX" x1="15" y1="15" x2="55" y2="70">
          <stop stopColor="#0D9488" />
          <stop offset="1" stopColor="#2DD4BF" />
        </linearGradient>
        <linearGradient id="ticO" x1="45" y1="35" x2="90" y2="90">
          <stop stopColor="#F59E0B" />
          <stop offset="1" stopColor="#FB923C" />
        </linearGradient>
      </defs>
      <rect x="8" y="8" width="84" height="84" rx="27" fill="#CCFBF1" />
      <path d="M36 23V77M64 23V77M23 36H77M23 64H77" stroke="#0F766E" strokeWidth="3" opacity=".16" />
      <path d="M24 23L49 48M49 23L24 48" stroke="url(#ticX)" strokeWidth="7" strokeLinecap="round" />
      <circle cx="65" cy="65" r="13" stroke="url(#ticO)" strokeWidth="7" />
      <circle cx="76" cy="22" r="4" fill="#F59E0B" />
      <path d="M19 76L22 80L28 73" stroke="#0D9488" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function ChessIcon() {
  return (
    <svg
      viewBox="0 0 100 100"
      fill="none"
      className="h-[72px] w-[72px] drop-shadow-[0_8px_10px_rgba(109,40,217,0.18)]"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="chessHorse" x1="22" y1="12" x2="78" y2="88">
          <stop stopColor="#A78BFA" />
          <stop offset=".5" stopColor="#7C3AED" />
          <stop offset="1" stopColor="#4F46E5" />
        </linearGradient>

        <linearGradient id="chessBase" x1="20" y1="70" x2="80" y2="90">
          <stop stopColor="#C4B5FD" />
          <stop offset="1" stopColor="#7C3AED" />
        </linearGradient>
      </defs>

      <rect x="5" y="5" width="90" height="90" rx="29" fill="#EDE9FE" />

      <path
        d="M25 77H75"
        stroke="#C4B5FD"
        strokeWidth="2"
        strokeLinecap="round"
      />

      <path
        d="M29 72H71L67 82H33L29 72Z"
        fill="url(#chessBase)"
      />

      <path
        d="M35 69
        L40 57
        L35 48
        L28 39
        L31 25
        L44 17
        L61 21
        L72 34
        L69 47
        L62 52
        L64 69
        Z"
        fill="url(#chessHorse)"
      />

      <path
        d="M31 25L44 17L42 31L35 39L31 25Z"
        fill="#C4B5FD"
        opacity=".8"
      />

      <path
        d="M44 17L61 21L72 34L59 31L50 37L42 31L44 17Z"
        fill="#A78BFA"
        opacity=".55"
      />

      <path
        d="M43 42L53 47L62 43"
        stroke="#DDD6FE"
        strokeWidth="2.5"
        strokeLinecap="round"
      />

      <circle cx="58" cy="31" r="3.2" fill="#FFFFFF" />
      <circle cx="59" cy="31" r="1.5" fill="#312E81" />

      <path
        d="M46 57L57 60L64 69H36L40 57"
        fill="#6D28D9"
        opacity=".5"
      />

      <path
        d="M33 84H67"
        stroke="#7C3AED"
        strokeWidth="3"
        strokeLinecap="round"
      />

      <circle cx="77" cy="22" r="4" fill="#A78BFA" />
      <circle cx="21" cy="52" r="2.5" fill="#C4B5FD" />
    </svg>
  )
}

function ArrowIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-1">
      <path d="M4 10H16M16 10L10.5 4.5M16 10L10.5 15.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function GameCard({
  href,
  title,
  description,
  icon,
  theme,
  tags,
  status,
}: {
  href: string
  title: string
  description: string
  icon: React.ReactNode
  theme: 'teal' | 'violet'
  tags: string[]
  status: string
}) {
  const colors = theme === 'teal'
    ? {
        border: 'hover:border-teal-300/70',
        glow: 'bg-teal-300/20',
        iconBg: 'from-teal-100/90 to-cyan-100/80',
        title: 'group-hover:text-teal-700',
        link: 'text-teal-700',
        status: 'border-emerald-200/70 bg-emerald-50/70 text-emerald-700',
        accent: 'bg-teal-500',
      }
    : {
        border: 'hover:border-violet-300/70',
        glow: 'bg-violet-300/25',
        iconBg: 'from-violet-100/90 to-indigo-100/80',
        title: 'group-hover:text-violet-700',
        link: 'text-violet-700',
        status: 'border-violet-200/70 bg-violet-50/70 text-violet-700',
        accent: 'bg-violet-500',
      }

  return (
    <Link
      href={href}
      className={`group relative block overflow-hidden rounded-[30px] border border-white/80 bg-white/55 p-5 shadow-[0_12px_40px_rgba(30,41,59,0.055)] backdrop-blur-2xl transition-all duration-500 hover:-translate-y-1.5 hover:bg-white/75 hover:shadow-[0_24px_60px_rgba(30,41,59,0.10)] sm:p-7 ${colors.border}`}
    >
      <div className={`pointer-events-none absolute -left-16 -top-20 h-56 w-56 rounded-full blur-3xl transition duration-500 group-hover:scale-125 ${colors.glow}`} />
      <div className="pointer-events-none absolute -bottom-24 right-1/3 h-48 w-48 rounded-full bg-indigo-200/15 blur-3xl" />

      <div className="relative flex items-center gap-4 sm:gap-6">
        <div className={`relative flex h-24 w-24 shrink-0 items-center justify-center rounded-[26px] border border-white/80 bg-gradient-to-br shadow-[inset_0_1px_0_rgba(255,255,255,.8),0_8px_20px_rgba(30,41,59,.05)] transition duration-500 group-hover:rotate-3 group-hover:scale-105 ${colors.iconBg}`}>
          {icon}
        </div>

        <div className="min-w-0 flex-1">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <h3 className={`text-xl font-black text-slate-900 transition-colors sm:text-2xl ${colors.title}`}>
              {title}
            </h3>
            <span className={`rounded-full border px-2.5 py-1 text-[10px] font-extrabold ${colors.status}`}>
              {status}
            </span>
          </div>

          <p className="text-sm leading-7 text-slate-500">
            {description}
          </p>

          <div className={`mt-3 inline-flex items-center gap-2 text-xs font-extrabold transition-all group-hover:gap-3 ${colors.link}`}>
            شروع بازی
            <ArrowIcon />
          </div>
        </div>
      </div>

      <div className="relative mt-6 flex flex-wrap gap-2 border-t border-white/70 pt-5">
        {tags.map((tag) => (
          <span
            key={tag}
            className="rounded-xl border border-white/80 bg-white/55 px-3 py-2 text-xs font-semibold text-slate-500 shadow-sm backdrop-blur-md"
          >
            {tag}
          </span>
        ))}
      </div>

      <div className={`absolute bottom-0 right-8 left-8 h-[2px] origin-right scale-x-0 rounded-full transition-transform duration-500 group-hover:scale-x-100 ${colors.accent}`} />
    </Link>
  )
}

export default function MiniGamesPage() {
  return (
    <main
      dir="rtl"
      className="relative min-h-screen overflow-hidden bg-[#F1F5FB] px-5 py-7 text-slate-800 sm:px-8 sm:py-10"
    >
      {/* Background atmosphere */}
      <div className="pointer-events-none absolute -right-36 -top-36 h-[500px] w-[500px] rounded-full bg-teal-300/25 blur-[110px]" />
      <div className="pointer-events-none absolute -bottom-40 -left-36 h-[500px] w-[500px] rounded-full bg-indigo-300/25 blur-[110px]" />
      <div className="pointer-events-none absolute left-1/3 top-1/3 h-72 w-72 rounded-full bg-cyan-200/15 blur-[100px]" />

      <div className="relative mx-auto max-w-5xl">
        {/* Navigation */}
        <Link
          href="/"
          className="group inline-flex items-center gap-2 rounded-2xl border border-white/80 bg-white/55 px-4 py-3 text-sm font-bold text-slate-600 shadow-[0_4px_20px_rgba(30,41,59,.04)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-0.5 hover:bg-white/80 hover:text-teal-700"
        >
          <span className="text-base transition-transform group-hover:translate-x-1" aria-hidden="true">→</span>
          بازگشت به صفحه اصلی
        </Link>

        {/* Header */}
        <header className="mb-11 mt-12">
          <div className="mb-6 inline-flex items-center gap-2.5 rounded-full border border-white/90 bg-white/55 px-4 py-2.5 shadow-sm backdrop-blur-xl">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-teal-400 opacity-50" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-teal-500" />
            </span>
            <span className="text-xs font-extrabold tracking-wide text-teal-800">
              سرگرمی و استراحت
            </span>
          </div>

          <h1 className="text-3xl font-black tracking-tight text-slate-900 sm:text-5xl">
            دنیای <span className="bg-gradient-to-l from-teal-600 via-cyan-600 to-indigo-600 bg-clip-text text-transparent">مینی‌گیم‌ها</span>
          </h1>

          <p className="mt-4 max-w-xl text-sm leading-8 text-slate-500 sm:text-base">
            کمی از درس فاصله بگیر، ذهن خودت را به چالش بکش و در رقابت با هوش مصنوعی مهارت‌هایت را محک بزن.
          </p>

        </header>

        {/* Games */}
        <section>
          <div className="mb-6 flex items-end justify-between gap-4">
            <div>
              <h2 className="text-xl font-black text-slate-800">
                بازی‌های موجود
              </h2>
              <p className="mt-2 text-xs text-slate-400">
                بازی موردعلاقه‌ات را انتخاب کن و وارد رقابت شو.
              </p>
            </div>
            <span className="rounded-xl border border-white/90 bg-white/55 px-3.5 py-2 text-xs font-bold text-slate-500 shadow-sm backdrop-blur-xl">
              ۰۲ بازی
            </span>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <GameCard
              href="/mini-games/tic-tac-toe"
              title="دوز هوشمند"
              description="در برابر هوش مصنوعی رقابت کن؛ ببین می‌توانی از ربات شکست‌ناپذیر امتیاز بگیری؟"
              icon={<GameIcon />}
              theme="teal"
              status="آماده بازی"
              tags={['تک‌نفره', 'هوش مصنوعی', 'بدون نیاز به اینترنت']}
            />

            <GameCard
              href="/mini-games/chess"
              title="شطرنج"
              description="در برابر موتور قدرتمند Stockfish بازی کن و با انتخاب سطح دشواری، مهارتت را به چالش بکش."
              icon={<ChessIcon />}
              theme="violet"
              status="آماده بازی"
              tags={['تک‌نفره', 'Stockfish AI', 'چند سطح دشواری']}
            />
          </div>
        </section>

        {/* Footer */}
        <footer className="mt-16 border-t border-white/80 pt-7 text-center">
          <p className="text-xs font-medium text-slate-400">
            تکلیف من
            <span className="mx-2 text-slate-300">·</span>
            جایی برای یادگیری و سرگرمی
          </p>
        </footer>
      </div>
    </main>
  )
}
