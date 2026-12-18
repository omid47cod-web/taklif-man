
import { redirect } from 'next/navigation'
import { cookies } from 'next/headers'
import { createHash } from 'crypto'
import { createClient } from '@/lib/supabase/server'

const SESSION_COOKIE = 'taklif-man-student-session'

function hashToken(token: string) {
  return createHash('sha256').update(token).digest('hex')
}

function LockIcon({ size = 28 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="4" y="10" width="16" height="11" rx="2.5" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3" />
      <path d="M12 14v3" />
    </svg>
  )
}

function AlertIcon() {
  return (
    <svg
      width="19"
      height="19"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M12 8v4m0 4h.01" />
    </svg>
  )
}

export default async function BlockedPage() {
  const cookieStore = await cookies()
  const token = cookieStore.get(SESSION_COOKIE)?.value

  if (!token) {
    redirect('/register')
  }

  const tokenHash = hashToken(token)
  const supabase = await createClient()

  const { data, error } = await supabase.rpc(
    'get_student_by_session',
    { p_token_hash: tokenHash }
  )

  if (error) {
    console.error('BLOCKED PAGE SESSION CHECK ERROR:', error)
    throw new Error('بررسی نشست دانش‌آموز انجام نشد.')
  }

  const student = Array.isArray(data) ? data[0] : data

  if (!student?.id) {
    redirect('/register')
  }

  if (student.is_blocked !== true) {
    redirect('/')
  }

  const reason =
    student.block_reason?.trim() ||
    'دلیل انسداد توسط مدیریت ثبت نشده است.'

  return (
    <main
      dir="rtl"
      className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#eaf3f4] px-4 py-10 text-[#173b50] sm:px-6"
    >
      {/* Background */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(13,148,136,0.17),transparent_45%),radial-gradient(ellipse_at_bottom_left,rgba(59,130,246,0.12),transparent_45%)]" />

      <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-teal-400/20 blur-[90px]" />
      <div className="pointer-events-none absolute -bottom-40 -left-32 h-[440px] w-[440px] rounded-full bg-blue-400/15 blur-[100px]" />
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/50 blur-[90px]" />

      {/* Main Card */}
      <section className="blocked-card relative w-full max-w-lg overflow-hidden rounded-[32px] border border-white/75 bg-white/55 shadow-[0_25px_80px_rgba(23,59,80,0.13)] backdrop-blur-2xl">

        {/* Top accent */}
        <div className="h-1.5 w-full bg-gradient-to-l from-teal-400 via-[#173b50] to-teal-400" />

        {/* Glass reflection */}
        <div className="pointer-events-none absolute -right-20 -top-32 h-64 w-64 rounded-full bg-white/70 blur-3xl" />

        <div className="relative px-5 py-9 sm:px-9 sm:py-11">

          {/* Status */}
          <div className="flex flex-col items-center text-center">

            <div className="relative mb-6">
              <div className="absolute inset-0 rounded-[30px] bg-red-400/20 blur-2xl" />

              <div className="relative flex h-[88px] w-[88px] items-center justify-center rounded-[28px] border border-white/90 bg-gradient-to-br from-white/90 to-red-50/75 text-red-500 shadow-[0_12px_35px_rgba(239,68,68,0.12)] backdrop-blur-xl">
                <LockIcon size={37} />
              </div>

              <span className="absolute -bottom-1 -left-1 flex h-7 w-7 items-center justify-center rounded-full border-[3px] border-white bg-red-500 text-white shadow-md">
                <svg
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </span>
            </div>

            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-red-200/70 bg-red-50/65 px-4 py-2 text-xs font-bold text-red-600 shadow-sm backdrop-blur-md">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-50" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-red-500" />
              </span>
              وضعیت حساب: مسدود
            </div>

            <h1 className="text-xl font-black leading-relaxed tracking-tight text-[#173b50] sm:text-2xl">
              دسترسی شما مسدود شده است
            </h1>

            <p className="mt-3 max-w-sm text-sm leading-8 text-[#71838b]">
              در حال حاضر امکان دسترسی به بخش‌های دانش‌آموزی برای حساب شما وجود ندارد.
            </p>
          </div>

          {/* Block Reason */}
          <div className="mt-8 rounded-[25px] border border-white/90 bg-white/45 p-4 shadow-[0_8px_30px_rgba(23,59,80,0.045)] backdrop-blur-xl sm:p-5">

            <div className="mb-4 flex items-center gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-teal-100/80 bg-gradient-to-br from-white/90 to-teal-50/80 text-[#0d9488] shadow-sm">
                <AlertIcon />
              </span>

              <div>
                <h2 className="text-sm font-extrabold text-[#173b50]">
                  دلیل انسداد حساب
                </h2>
                <p className="mt-1 text-[11px] text-[#84969c]">
                  توضیحات ثبت‌شده توسط مدیریت
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-white/90 bg-white/60 px-4 py-4 shadow-inner backdrop-blur-lg">
              <p className="break-words text-sm leading-8 text-[#526b75]">
                {reason}
              </p>
            </div>
          </div>

          {/* Guidance */}
          <div className="mt-5 flex items-start gap-3 rounded-[20px] border border-white/80 bg-white/40 p-4 shadow-sm backdrop-blur-xl">
            <span className="mt-0.5 shrink-0 text-[#0d9488]">
              <AlertIcon />
            </span>

            <p className="text-xs leading-8 text-[#71838b]">
              اگر درباره این محدودیت پرسشی دارید یا فکر می‌کنید اشتباهی رخ داده است، برای پیگیری موضوع با مدیریت برنامه هماهنگ کنید.
            </p>
          </div>

          {/* Footer */}
          <div className="mt-9 flex items-center justify-center gap-2 text-xs text-[#91a0a5]">
            <span className="text-[#0d9488]">✦</span>
            <span className="font-black text-[#173b50]">تکلیف من</span>
            <span className="mx-1 text-[#d8e1e3]">|</span>
            <span>مدیریت دسترسی</span>
            <span className="text-[#0d9488]">✦</span>
          </div>
        </div>
      </section>

      <style>{`
        .blocked-card {
          animation: blockedEnter 650ms cubic-bezier(.2,.8,.2,1) both;
        }

        @keyframes blockedEnter {
          from {
            opacity: 0;
            transform: translateY(22px) scale(.98);
            filter: blur(8px);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
            filter: blur(0);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .blocked-card {
            animation: none;
          }
        }
      `}</style>
    </main>
  )
}
