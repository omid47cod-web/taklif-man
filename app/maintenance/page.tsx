
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

export const dynamic = 'force-dynamic'

type MaintenancePageProps = {
  searchParams: Promise<{
    temporary?: string
  }>
}

export default async function MaintenancePage({
  searchParams,
}: MaintenancePageProps) {
  const params = await searchParams
  const isTemporaryError = params.temporary === '1'

  const supabase = await createClient()

  const { data, error } = await supabase.rpc(
    'get_global_access_status'
  )

  const status = Array.isArray(data) ? data[0] : data

  if (
    !isTemporaryError &&
    !error &&
    status?.enabled !== true
  ) {
    redirect('/')
  }

  const title = isTemporaryError
    ? 'بررسی حساب شما موقتاً امکان‌پذیر نیست.'
    : 'ارتباط با این اپلیکیشن توسط مدیریت قطع شده است!'

  const reason = isTemporaryError
    ? 'در حال حاضر امکان بررسی نشست شما وجود ندارد. لطفاً کمی بعد دوباره مراجعه کنید.'
    : error
      ? 'در حال حاضر امکان بررسی وضعیت سامانه وجود ندارد.'
      : status?.reason ||
        'دسترسی دانش‌آموزان موقتاً غیرفعال شده است.'

  return (
    <main
      dir="rtl"
      className="maintenance-page relative flex min-h-screen items-center justify-center overflow-hidden px-5 py-12 text-[#173b50]"
    >
      {/* Background decoration */}
      <div className="pointer-events-none absolute inset-0">
        <div className="ambient ambient-top" />
        <div className="ambient ambient-bottom" />
        <div className="ambient ambient-center" />

        <div className="background-pattern" />
      </div>

      <section className="maintenance-card relative w-full max-w-lg overflow-hidden rounded-[30px] p-7 text-center sm:p-10">
        {/* Glass highlight */}
        <div className="card-highlight" />

        {/* Icon */}
        <div className="icon-wrapper mx-auto mb-7 flex h-20 w-20 items-center justify-center rounded-[25px]">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-10 w-10"
          >
            <rect x="4" y="10" width="16" height="11" rx="2.5" />
            <path d="M8 10V7a4 4 0 0 1 8 0v3" />
            <path d="M12 14v3" />
          </svg>
        </div>

        {/* Brand */}
        <p className="mb-3 text-xs font-bold tracking-[0.2em] text-[#0d9488]">
          TAKLIF MAN
        </p>

        <div className="brand-line mx-auto mb-5" />

        {/* Main title */}
        <h1 className="text-2xl font-extrabold leading-[1.9] text-[#173b50] sm:text-3xl">
          {title}
        </h1>

        <p className="mt-3 text-sm leading-7 text-[#71858e]">
          {isTemporaryError
            ? 'لطفاً کمی صبر کنید تا امکان بررسی حساب شما دوباره فراهم شود.'
            : 'در حال حاضر امکان استفاده از خدمات آموزشی سامانه وجود ندارد.'}
        </p>

        {/* Reason panel */}
        <div className="reason-panel mt-8 rounded-[19px] p-5 text-right">
          <div className="flex items-center gap-2">
            <div className="reason-icon flex h-8 w-8 items-center justify-center rounded-[10px]">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                className="h-4 w-4"
              >
                <circle cx="12" cy="12" r="9" />
                <path d="M12 11v5M12 8h.01" />
              </svg>
            </div>

            <p className="text-xs font-extrabold text-[#a87935]">
              {isTemporaryError ? 'وضعیت سامانه' : 'دلیل قطع ارتباط'}
            </p>
          </div>

          <p className="mt-4 whitespace-pre-wrap text-sm leading-8 text-[#5d5140]">
            {reason}
          </p>
        </div>

        {/* Footer message */}
        <div className="mt-8 flex items-center justify-center gap-2 text-sm text-[#71858e]">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            className="h-4 w-4 text-[#0d9488]"
          >
            <path d="M12 3v3M12 18v3M3 12h3M18 12h3" />
            <circle cx="12" cy="12" r="6" />
          </svg>

          <span>لطفاً بعداً دوباره مراجعه کنید.</span>
        </div>

        {/* Bottom brand */}
        <div className="mt-9 border-t border-white/70 pt-5">
          <div className="flex items-center justify-center gap-2">
            <span className="text-sm text-[#0d9488]">✦</span>
            <span className="text-xs font-extrabold text-[#173b50]">
              تکلیف من
            </span>
          </div>

          <p className="mt-2 text-[10px] text-[#9aabb1]">
            فضای آموزشی شما
          </p>
        </div>
      </section>

      <style>{`
        .maintenance-page {
          isolation: isolate;
          background:
            radial-gradient(ellipse at 12% 15%, rgba(117, 216, 202, 0.2), transparent 38%),
            radial-gradient(ellipse at 88% 75%, rgba(154, 203, 224, 0.2), transparent 40%),
            linear-gradient(145deg, #f5fafb, #edf5f6 52%, #f7fafa);
          font-family: var(--font-vazirmatn), Tahoma, sans-serif;
        }

        .ambient {
          position: absolute;
          border-radius: 50%;
          pointer-events: none;
        }

        .ambient-top {
          width: 380px;
          height: 380px;
          top: -180px;
          right: -100px;
          background: radial-gradient(
            circle,
            rgba(45, 183, 163, 0.2),
            transparent 70%
          );
          filter: blur(12px);
        }

        .ambient-bottom {
          width: 420px;
          height: 420px;
          bottom: -200px;
          left: -130px;
          background: radial-gradient(
            circle,
            rgba(106, 171, 211, 0.19),
            transparent 70%
          );
          filter: blur(12px);
        }

        .ambient-center {
          width: 300px;
          height: 300px;
          top: 35%;
          left: 50%;
          transform: translateX(-50%);
          background: radial-gradient(
            circle,
            rgba(130, 214, 196, 0.12),
            transparent 70%
          );
          filter: blur(18px);
        }

        .background-pattern {
          position: absolute;
          inset: 0;
          opacity: 0.18;
          background-image: radial-gradient(
            rgba(44, 113, 123, 0.22) 0.7px,
            transparent 0.7px
          );
          background-size: 19px 19px;
          mask-image: linear-gradient(to bottom, black, transparent 85%);
        }

        .maintenance-card {
          background: rgba(255, 255, 255, 0.63);
          border: 1px solid rgba(255, 255, 255, 0.9);
          box-shadow:
            0 25px 80px rgba(23, 59, 80, 0.09),
            0 5px 18px rgba(23, 59, 80, 0.035),
            inset 0 1px 0 rgba(255, 255, 255, 0.95);
          -webkit-backdrop-filter: blur(26px) saturate(160%);
          backdrop-filter: blur(26px) saturate(160%);
          animation: card-enter 0.55s cubic-bezier(0.2, 0.7, 0.2, 1) both;
        }

        .card-highlight {
          position: absolute;
          top: 0;
          right: 12%;
          left: 12%;
          height: 1px;
          background: linear-gradient(
            90deg,
            transparent,
            rgba(255, 255, 255, 1),
            transparent
          );
          pointer-events: none;
        }

        .icon-wrapper {
          color: #0d9488;
          background: linear-gradient(
            145deg,
            rgba(224, 246, 241, 0.95),
            rgba(205, 237, 231, 0.65)
          );
          border: 1px solid rgba(255, 255, 255, 0.95);
          box-shadow:
            0 12px 28px rgba(13, 148, 136, 0.12),
            inset 0 1px 0 rgba(255, 255, 255, 1);
          animation: icon-enter 0.65s ease both;
        }

        .brand-line {
          width: 28px;
          height: 2px;
          border-radius: 10px;
          background: linear-gradient(90deg, transparent, #0d9488, transparent);
        }

        .reason-panel {
          background: rgba(255, 250, 240, 0.7);
          border: 1px solid rgba(240, 223, 189, 0.85);
          box-shadow:
            inset 0 1px 0 rgba(255, 255, 255, 0.85),
            0 8px 22px rgba(166, 121, 53, 0.045);
          -webkit-backdrop-filter: blur(15px);
          backdrop-filter: blur(15px);
        }

        .reason-icon {
          color: #a87935;
          background: rgba(245, 230, 201, 0.75);
          border: 1px solid rgba(255, 255, 255, 0.85);
        }

        @keyframes card-enter {
          from {
            opacity: 0;
            transform: translateY(14px) scale(0.985);
          }

          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        @keyframes icon-enter {
          from {
            opacity: 0;
            transform: translateY(8px) scale(0.92);
          }

          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        @media (max-width: 480px) {
          .maintenance-card {
            border-radius: 25px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          *,
          *::before,
          *::after {
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: 0.01ms !important;
          }
        }
      `}</style>
    </main>
  )
}
