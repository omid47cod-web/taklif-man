
'use client'

import { useCallback, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

type Homework = {
  id: string
  title: string
  due_date: string | null
  is_red: boolean
  created_at: string
}

function Icon({
  name,
  size = 20,
}: {
  name: 'back' | 'book' | 'calendar' | 'star' | 'arrow' | 'refresh' | 'check'
  size?: number
}) {
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true as const,
  }

  switch (name) {
    case 'back':
      return <svg {...common}><path d="m15 18-6-6 6-6" /></svg>

    case 'book':
      return (
        <svg {...common}>
          <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21V5.5Z" />
          <path d="M4 18.5A2.5 2.5 0 0 1 6.5 16H20M8 7h8M8 10h6" />
        </svg>
      )

    case 'calendar':
      return (
        <svg {...common}>
          <rect x="3.5" y="5.5" width="17" height="15" rx="3" />
          <path d="M7.5 3.5v4M16.5 3.5v4M3.5 10h17" />
        </svg>
      )

    case 'star':
      return (
        <svg {...common}>
          <path d="m12 3 2.75 5.58 6.16.9-4.45 4.34 1.05 6.13L12 17.06l-5.51 2.89 1.05-6.13-4.45-4.34 6.16-.9L12 3Z" />
        </svg>
      )

    case 'arrow':
      return <svg {...common}><path d="M5 12h14m-6-6 6 6-6 6" /></svg>

    case 'refresh':
      return (
        <svg {...common}>
          <path d="M20 7v5h-5M4 17v-5h5" />
          <path d="M5.6 9a7 7 0 0 1 11.7-2L20 12M4 12l2.7 5a7 7 0 0 0 11.7-2" />
        </svg>
      )

    case 'check':
      return <svg {...common}><path d="m5 12 4 4L19 6" /></svg>
  }
}

function formatDate(date: string | null) {
  if (!date?.trim()) return 'بدون مهلت مشخص'

  const value = date.trim()

  if (/[آ-ی]/.test(value)) {
    return value
  }

  const parsed = new Date(`${value.slice(0, 10)}T12:00:00`)

  if (Number.isNaN(parsed.getTime())) {
    return value
  }

  return new Intl.DateTimeFormat('fa-IR', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(parsed)
}

export default function HomeworkPage() {
  const router = useRouter()

  const [homework, setHomework] = useState<Homework[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadHomework = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const supabase = createClient()

      const { data, error: queryError } = await supabase
        .from('homework')
        .select('id, title, due_date, is_red, created_at')
        .order('created_at', { ascending: false })

      if (queryError) throw queryError

      setHomework((data ?? []) as Homework[])
    } catch {
      setError('دریافت تکالیف انجام نشد. اتصال اینترنت را بررسی و دوباره تلاش کن.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    const student = localStorage.getItem('taklif-man-student')

    if (!student) {
      router.replace('/register')
      return
    }

    void loadHomework()
  }, [router, loadHomework])

  return (
    <main className="homework-page" dir="rtl">
      <div className="ambient ambient-one" aria-hidden="true" />
      <div className="ambient ambient-two" aria-hidden="true" />
      <div className="ambient ambient-three" aria-hidden="true" />
      <div className="background-grid" aria-hidden="true" />

      <div className="container">
        <header className="topbar glass-panel">
          <button
            type="button"
            className="back-button glass-control"
            onClick={() => router.back()}
            aria-label="بازگشت"
          >
            <Icon name="back" />
          </button>

          <div className="brand">
            <div className="brand-logo">
              <Icon name="book" size={22} />
            </div>

            <div className="brand-text">
              <span className="brand-name">تکلیف من</span>
              <span className="brand-en">TAKLIF MAN</span>
            </div>
          </div>

          <div className="brand-status" title="تکلیف من">
            <span />
            <span className="status-label">فعال</span>
          </div>
        </header>

        <section className="page-heading">
          <div className="eyebrow">
            <span className="eyebrow-icon">
              <Icon name="book" size={14} />
            </span>
            فضای آموزشی شما
          </div>

          <h1>
            تکالیف <span>جاری</span>
          </h1>

          <p className="intro">
            تکالیف کلاس را ببین و جزئیات هرکدام را بررسی کن.
          </p>

          <div className="heading-decoration">
            <span />
            <span />
            <span />
          </div>
        </section>

        <section className="list-section glass-panel">
          <div className="list-heading">
            <div className="list-heading-title">
              <div className="heading-icon">
                <Icon name="book" size={19} />
              </div>

              <div>
                <h2>فهرست تکالیف</h2>
                <p>آخرین تکالیف ثبت‌شده</p>
              </div>
            </div>

            <div className="count-pill" aria-live="polite">
              {loading ? (
                <span className="count-dot" />
              ) : (
                <>
                  <span className="count-number">
                    {homework.length.toLocaleString('fa-IR')}
                  </span>
                  <span>تکلیف</span>
                </>
              )}
            </div>
          </div>

          <div className="section-divider" />

          {loading ? (
            <div className="homework-list" aria-label="در حال بارگذاری تکالیف">
              {[1, 2, 3, 4].map((item) => (
                <div className="skeleton-card" key={item}>
                  <div className="skeleton-icon shimmer" />

                  <div className="skeleton-body">
                    <div className="skeleton-line title-line shimmer" />
                    <div className="skeleton-line date-line shimmer" />
                  </div>

                  <div className="skeleton-arrow shimmer" />
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="state-card">
              <div className="state-icon">
                <Icon name="refresh" size={25} />
              </div>

              <h3>بارگذاری تکالیف ناموفق بود</h3>
              <p>{error}</p>

              <button
                type="button"
                className="retry-button"
                onClick={() => void loadHomework()}
              >
                <Icon name="refresh" size={17} />
                تلاش دوباره
              </button>
            </div>
          ) : homework.length === 0 ? (
            <div className="state-card empty-state">
              <div className="empty-illustration">
                <div className="empty-circle">
                  <Icon name="book" size={30} />
                </div>

                <span className="empty-star star-one">✦</span>
                <span className="empty-star star-two">✧</span>
              </div>

              <h3>فعلاً تکلیفی نداری!</h3>

              <p>
                هر وقت تکلیف جدیدی ثبت شود، اینجا نمایش داده می‌شود.
              </p>

              <div className="empty-note">
                <Icon name="check" size={15} />
                <span>همه‌چیز مرتب است</span>
              </div>
            </div>
          ) : (
            <div className="homework-list">
              {homework.map((item, index) => (
                <button
                  type="button"
                  className={`homework-card ${item.is_red ? 'important-card' : ''}`}
                  key={item.id}
                  onClick={() => router.push(`/homework/${item.id}`)}
                  aria-label={`مشاهده تکلیف ${item.title}`}
                  style={{ animationDelay: `${Math.min(index, 8) * 45}ms` }}
                >
                  <div className={`assignment-icon ${item.is_red ? 'important-icon' : ''}`}>
                    <Icon name={item.is_red ? 'star' : 'book'} size={19} />
                  </div>

                  <div className="assignment-content">
                    <div className="assignment-title-row">
                      <h3>{item.title}</h3>

                      {item.is_red && (
                        <span className="important-badge">
                          <Icon name="star" size={10} />
                          مهم
                        </span>
                      )}
                    </div>

                    <div className="assignment-date">
                      <Icon name="calendar" size={14} />
                      <span>{formatDate(item.due_date)}</span>
                    </div>
                  </div>

                  <div className="assignment-arrow">
                    <Icon name="back" size={17} />
                  </div>

                  <span className="assignment-number">
                    {(index + 1).toLocaleString('fa-IR')}
                  </span>
                </button>
              ))}
            </div>
          )}
        </section>

        {!loading && !error && homework.length > 0 && (
          <div className="bottom-note">
            <span className="bottom-note-icon">
              <Icon name="check" size={14} />
            </span>

            برای مشاهده جزئیات، تکلیف موردنظرت را انتخاب کن.
          </div>
        )}

        <footer className="footer">
          <div className="footer-rule" />

          <div className="footer-brand">
            <span className="footer-star">✦</span>
            <span>تکلیف من</span>
          </div>

          <p>همه تکالیف کلاس، ساده و همیشه در دسترس.</p>
        </footer>
      </div>

      <style jsx>{`
        .homework-page {
          --navy: #173b50;
          --teal: #0d9488;
          --muted: #758b94;
          position: relative;
          isolation: isolate;
          min-height: 100vh;
          overflow: hidden;
          padding: 22px 18px 28px;
          color: var(--navy);
          background:
            radial-gradient(ellipse at 50% -15%, rgba(255,255,255,.98), transparent 52%),
            linear-gradient(145deg, #edf6f6 0%, #f4f8f9 48%, #eaf4f3 100%);
          font-family: var(--font-vazirmatn), Tahoma, sans-serif;
        }

        .ambient {
          position: absolute;
          z-index: -1;
          pointer-events: none;
          border-radius: 50%;
          filter: blur(75px);
        }

        .ambient-one {
          top: -160px;
          right: -120px;
          width: 440px;
          height: 440px;
          background: rgba(20, 184, 166, .19);
        }

        .ambient-two {
          top: 340px;
          left: -190px;
          width: 440px;
          height: 440px;
          background: rgba(56, 189, 248, .12);
        }

        .ambient-three {
          right: 30%;
          bottom: -220px;
          width: 420px;
          height: 420px;
          background: rgba(52, 211, 153, .12);
        }

        .background-grid {
          position: absolute;
          z-index: -1;
          inset: 0;
          opacity: .16;
          pointer-events: none;
          background-image: radial-gradient(#8caeae 0.7px, transparent 0.7px);
          background-size: 23px 23px;
          mask-image: linear-gradient(to bottom, black, transparent 80%);
        }

        .container {
          width: 100%;
          max-width: 660px;
          margin: 0 auto;
        }

        .glass-panel {
          background: rgba(255, 255, 255, .57);
          border: 1px solid rgba(255, 255, 255, .88);
          box-shadow:
            0 15px 45px rgba(31, 76, 86, .055),
            inset 0 1px 0 rgba(255, 255, 255, .9);
          backdrop-filter: blur(24px) saturate(150%);
          -webkit-backdrop-filter: blur(24px) saturate(150%);
        }

        .topbar {
          display: flex;
          align-items: center;
          gap: 12px;
          min-height: 65px;
          padding: 11px 13px;
          border-radius: 21px;
        }

        .glass-control {
          background: rgba(255, 255, 255, .68);
          border: 1px solid rgba(255, 255, 255, .95);
          box-shadow: 0 4px 13px rgba(23, 59, 80, .045);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
        }

        .back-button {
          display: grid;
          flex-shrink: 0;
          place-items: center;
          width: 40px;
          height: 40px;
          padding: 0;
          color: var(--navy);
          border-radius: 13px;
          cursor: pointer;
          transition: .2s ease;
        }

        .back-button:hover {
          color: var(--teal);
          background: #e8f7f4;
          transform: translateY(-2px);
        }

        .brand {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-right: auto;
        }

        .brand-logo {
          display: grid;
          place-items: center;
          width: 41px;
          height: 41px;
          color: #fff;
          background: linear-gradient(145deg, #1d5269, #0d9488);
          border: 1px solid rgba(255,255,255,.4);
          border-radius: 14px;
          box-shadow: 0 7px 18px rgba(13, 148, 136, .23);
        }

        .brand-text {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }

        .brand-name {
          color: var(--navy);
          font-size: 13px;
          font-weight: 900;
        }

        .brand-en {
          color: #7c929b;
          font-family: Arial, sans-serif;
          font-size: 8px;
          font-weight: 700;
          letter-spacing: 1.5px;
          direction: ltr;
        }

        .brand-status {
          display: flex;
          align-items: center;
          gap: 7px;
          padding: 7px 10px;
          color: #168477;
          background: rgba(225, 248, 241, .72);
          border: 1px solid rgba(183, 231, 218, .8);
          border-radius: 20px;
        }

        .brand-status > span:first-child {
          width: 7px;
          height: 7px;
          background: #10b981;
          border-radius: 50%;
          box-shadow: 0 0 0 4px rgba(16,185,129,.12);
        }

        .status-label {
          font-size: 10px;
          font-weight: 800;
        }

        .page-heading {
          position: relative;
          padding: 39px 5px 29px;
        }

        .eyebrow {
          display: flex;
          align-items: center;
          gap: 8px;
          color: var(--teal);
          font-size: 11px;
          font-weight: 800;
        }

        .eyebrow-icon {
          display: grid;
          place-items: center;
          width: 24px;
          height: 24px;
          color: #0d9488;
          background: rgba(255,255,255,.65);
          border: 1px solid rgba(255,255,255,.95);
          border-radius: 8px;
        }

        .page-heading h1 {
          margin: 10px 0 5px;
          color: var(--navy);
          font-size: clamp(29px, 6vw, 36px);
          font-weight: 900;
          line-height: 1.5;
          letter-spacing: -.7px;
        }

        .page-heading h1 span {
          color: var(--teal);
          text-shadow: 0 5px 20px rgba(13,148,136,.12);
        }

        .intro {
          margin: 0;
          color: var(--muted);
          font-size: 12px;
          line-height: 2;
        }

        .heading-decoration {
          display: flex;
          align-items: center;
          gap: 5px;
          margin-top: 17px;
        }

        .heading-decoration span {
          height: 3px;
          border-radius: 5px;
          background: linear-gradient(90deg, #0d9488, #71c9bd);
        }

        .heading-decoration span:nth-child(1) { width: 27px; }
        .heading-decoration span:nth-child(2) { width: 10px; opacity: .55; }
        .heading-decoration span:nth-child(3) { width: 5px; opacity: .3; }

        .list-section {
          padding: 18px;
          border-radius: 25px;
        }

        .list-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          margin-bottom: 15px;
        }

        .list-heading-title {
          display: flex;
          align-items: center;
          gap: 10px;
          min-width: 0;
        }

        .heading-icon {
          display: grid;
          flex-shrink: 0;
          place-items: center;
          width: 40px;
          height: 40px;
          color: var(--teal);
          background: linear-gradient(145deg, rgba(229,248,244,.95), rgba(255,255,255,.85));
          border: 1px solid rgba(255,255,255,.95);
          border-radius: 13px;
          box-shadow: 0 5px 14px rgba(13,148,136,.07);
        }

        .list-heading h2 {
          margin: 0;
          color: var(--navy);
          font-size: 13px;
          font-weight: 900;
        }

        .list-heading p {
          margin: 4px 0 0;
          color: #899da3;
          font-size: 10px;
        }

        .count-pill {
          display: inline-flex;
          flex-shrink: 0;
          align-items: center;
          gap: 5px;
          min-height: 31px;
          padding: 0 11px;
          color: #62777f;
          background: rgba(255,255,255,.62);
          border: 1px solid rgba(255,255,255,.95);
          border-radius: 10px;
          box-shadow: 0 3px 12px rgba(23,59,80,.035);
          font-size: 10px;
        }

        .count-number {
          color: var(--teal);
          font-size: 12px;
          font-weight: 900;
        }

        .count-dot {
          width: 13px;
          height: 13px;
          border: 2px solid #d6e8e6;
          border-top-color: var(--teal);
          border-radius: 50%;
          animation: spin .8s linear infinite;
        }

        .section-divider {
          height: 1px;
          margin-bottom: 15px;
          background: linear-gradient(90deg, transparent, rgba(145,180,181,.35), transparent);
        }

        .homework-list {
          display: flex;
          flex-direction: column;
          gap: 9px;
        }

        .homework-card {
          position: relative;
          display: flex;
          align-items: center;
          width: 100%;
          min-height: 70px;
          gap: 11px;
          padding: 10px 12px;
          overflow: hidden;
          color: inherit;
          text-align: right;
          background: rgba(255,255,255,.58);
          border: 1px solid rgba(255,255,255,.95);
          border-radius: 16px;
          box-shadow:
            0 5px 17px rgba(23,59,80,.035),
            inset 0 1px 0 rgba(255,255,255,.95);
          backdrop-filter: blur(15px);
          -webkit-backdrop-filter: blur(15px);
          cursor: pointer;
          transition: background .2s ease, border-color .2s ease, transform .2s ease, box-shadow .2s ease;
          animation: enter .35s ease both;
        }

        .homework-card::before {
          position: absolute;
          top: 0;
          right: 0;
          width: 3px;
          height: 100%;
          content: '';
          background: linear-gradient(180deg, #5cc8b8, #0d9488);
          opacity: 0;
          transition: opacity .2s ease;
        }

        .homework-card:hover {
          background: rgba(255,255,255,.84);
          border-color: rgba(146,211,201,.85);
          box-shadow: 0 9px 24px rgba(13,148,136,.09);
          transform: translateY(-2px);
        }

        .homework-card:hover::before {
          opacity: 1;
        }

        .homework-card:focus-visible,
        .back-button:focus-visible,
        .retry-button:focus-visible {
          outline: 2px solid var(--teal);
          outline-offset: 3px;
        }

        .important-card {
          background: rgba(255, 250, 238, .67);
          border-color: rgba(245, 220, 169, .8);
        }

        .important-card::before {
          background: linear-gradient(180deg, #e8b957, #c28b2f);
        }

        .important-card:hover {
          background: rgba(255, 249, 231, .92);
          border-color: #e6c982;
        }

        .assignment-icon {
          display: grid;
          flex-shrink: 0;
          place-items: center;
          width: 40px;
          height: 40px;
          color: #287d7a;
          background: linear-gradient(145deg, rgba(224,246,241,.95), rgba(255,255,255,.9));
          border: 1px solid rgba(255,255,255,.95);
          border-radius: 13px;
          box-shadow: 0 4px 11px rgba(13,148,136,.07);
        }

        .important-icon {
          color: #b17b24;
          background: linear-gradient(145deg, #fff0ce, #fffaf0);
          border-color: rgba(255,255,255,.95);
        }

        .assignment-content {
          flex: 1;
          min-width: 0;
          padding: 1px 0;
        }

        .assignment-title-row {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 7px;
          margin-bottom: 5px;
        }

        .assignment-title-row h3 {
          margin: 0;
          color: var(--navy);
          font-size: 12px;
          font-weight: 800;
          line-height: 1.8;
          overflow-wrap: anywhere;
        }

        .important-badge {
          display: inline-flex;
          align-items: center;
          gap: 3px;
          padding: 2px 7px;
          color: #a66f1c;
          background: rgba(255, 243, 216, .85);
          border: 1px solid rgba(241, 224, 184, .9);
          border-radius: 7px;
          font-size: 9px;
          line-height: 1.7;
        }

        .assignment-date {
          display: flex;
          align-items: center;
          gap: 5px;
          color: #84979d;
          font-size: 10px;
          line-height: 1.7;
        }

        .assignment-date :global(svg) {
          flex-shrink: 0;
          color: var(--teal);
        }

        .assignment-arrow {
          display: grid;
          flex-shrink: 0;
          place-items: center;
          width: 29px;
          height: 29px;
          color: #458e89;
          background: rgba(230,247,243,.8);
          border: 1px solid rgba(255,255,255,.95);
          border-radius: 10px;
          transition: transform .2s ease;
        }

        .assignment-arrow :global(svg) {
          transform: rotate(180deg);
        }

        .homework-card:hover .assignment-arrow {
          transform: translateX(-3px);
        }

        .assignment-number {
          position: absolute;
          top: 5px;
          left: 9px;
          color: #a9c0c1;
          font-size: 8px;
          pointer-events: none;
        }

        .state-card {
          display: flex;
          align-items: center;
          flex-direction: column;
          padding: 35px 18px;
          text-align: center;
          background: rgba(255,255,255,.48);
          border: 1px solid rgba(255,255,255,.88);
          border-radius: 19px;
          box-shadow: inset 0 1px 0 rgba(255,255,255,.9);
          backdrop-filter: blur(18px);
          -webkit-backdrop-filter: blur(18px);
        }

        .state-icon {
          display: grid;
          place-items: center;
          width: 51px;
          height: 51px;
          margin-bottom: 14px;
          color: var(--teal);
          background: rgba(225,246,241,.8);
          border: 1px solid rgba(255,255,255,.95);
          border-radius: 16px;
          box-shadow: 0 6px 18px rgba(13,148,136,.08);
        }

        .state-card h3 {
          margin: 0;
          color: var(--navy);
          font-size: 14px;
          font-weight: 900;
        }

        .state-card p {
          max-width: 330px;
          margin: 8px 0 0;
          color: #82969d;
          font-size: 11px;
          line-height: 2;
        }

        .retry-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          min-height: 39px;
          margin-top: 17px;
          padding: 0 15px;
          color: #fff;
          background: linear-gradient(135deg, #159e91, #087e74);
          border: 1px solid rgba(255,255,255,.5);
          border-radius: 11px;
          box-shadow: 0 6px 16px rgba(13,148,136,.2);
          font-family: inherit;
          font-size: 11px;
          font-weight: 700;
          cursor: pointer;
          transition: transform .2s ease, box-shadow .2s ease;
        }

        .retry-button:hover {
          transform: translateY(-2px);
          box-shadow: 0 9px 20px rgba(13,148,136,.25);
        }

        .empty-illustration {
          position: relative;
          display: grid;
          place-items: center;
          width: 88px;
          height: 82px;
          margin-bottom: 12px;
        }

        .empty-circle {
          display: grid;
          place-items: center;
          width: 59px;
          height: 59px;
          color: var(--teal);
          background: linear-gradient(145deg, rgba(222,245,239,.95), rgba(255,255,255,.9));
          border: 1px solid rgba(255,255,255,.95);
          border-radius: 19px;
          box-shadow: 0 8px 22px rgba(13,148,136,.1);
          transform: rotate(-4deg);
        }

        .empty-star {
          position: absolute;
          color: #0d9488;
        }

        .star-one {
          top: 5px;
          right: 5px;
          font-size: 15px;
        }

        .star-two {
          bottom: 4px;
          left: 5px;
          color: #83b9b3;
          font-size: 18px;
        }

        .empty-note {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          margin-top: 17px;
          padding: 7px 11px;
          color: #16847b;
          background: rgba(225,246,239,.8);
          border: 1px solid rgba(255,255,255,.9);
          border-radius: 9px;
          font-size: 10px;
        }

        .skeleton-card {
          display: flex;
          align-items: center;
          gap: 11px;
          min-height: 70px;
          padding: 10px 12px;
          background: rgba(255,255,255,.55);
          border: 1px solid rgba(255,255,255,.9);
          border-radius: 16px;
        }

        .skeleton-icon {
          flex-shrink: 0;
          width: 40px;
          height: 40px;
          border-radius: 13px;
        }

        .skeleton-body {
          display: flex;
          flex: 1;
          flex-direction: column;
          gap: 9px;
        }

        .skeleton-line {
          height: 8px;
          border-radius: 5px;
        }

        .title-line { width: 53%; }
        .date-line { width: 32%; height: 6px; }

        .skeleton-arrow {
          width: 29px;
          height: 29px;
          border-radius: 10px;
        }

        .shimmer {
          background: linear-gradient(100deg, rgba(220,235,234,.65) 25%, rgba(255,255,255,.9) 50%, rgba(220,235,234,.65) 75%);
          background-size: 200% 100%;
          animation: shimmer 1.5s ease-in-out infinite;
        }

        .bottom-note {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          margin-top: 15px;
          color: #84979d;
          font-size: 10px;
          line-height: 1.8;
          text-align: center;
        }

        .bottom-note-icon {
          display: grid;
          place-items: center;
          color: var(--teal);
        }

        .footer {
          display: flex;
          align-items: center;
          flex-direction: column;
          margin-top: 35px;
          text-align: center;
        }

        .footer-rule {
          width: 100%;
          height: 1px;
          margin-bottom: 17px;
          background: linear-gradient(90deg, transparent, rgba(153,185,185,.55), transparent);
        }

        .footer-brand {
          display: flex;
          align-items: center;
          gap: 6px;
          color: var(--navy);
          font-size: 11px;
          font-weight: 900;
        }

        .footer-star {
          color: var(--teal);
          font-size: 12px;
        }

        .footer p {
          margin: 6px 0 0;
          color: #94a5aa;
          font-size: 10px;
          line-height: 1.8;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        @keyframes shimmer {
          to { background-position: -200% 0; }
        }

        @keyframes enter {
          from { opacity: 0; transform: translateY(7px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @media (min-width: 600px) {
          .homework-page { padding-top: 27px; }
          .page-heading { padding-top: 42px; padding-bottom: 32px; }
          .list-section { padding: 21px; }
          .homework-card { min-height: 73px; padding: 11px 14px; }
        }

        @media (max-width: 420px) {
          .homework-page { padding: 15px 12px 20px; }
          .topbar { min-height: 59px; padding: 9px; border-radius: 17px; }
          .page-heading { padding-top: 30px; padding-bottom: 23px; }
          .page-heading h1 { font-size: 30px; }
          .intro { font-size: 11px; }
          .list-section { padding: 12px; border-radius: 19px; }
          .list-heading { margin-bottom: 12px; }
          .homework-list { gap: 7px; }
          .homework-card { min-height: 65px; gap: 8px; padding: 9px; border-radius: 13px; }
          .assignment-icon { width: 35px; height: 35px; border-radius: 11px; }
          .assignment-title-row h3 { font-size: 11px; }
          .assignment-date { font-size: 9px; }
          .assignment-arrow { width: 26px; height: 26px; }
          .status-label { display: none; }
        }

        @media (prefers-reduced-motion: reduce) {
          *,
          *::before,
          *::after {
            animation-duration: .01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: .01ms !important;
          }
        }

        @supports not (backdrop-filter: blur(10px)) {
          .glass-panel,
          .homework-card,
          .state-card {
            background: rgba(255,255,255,.94);
          }
        }
      `}</style>
    </main>
  )
}
