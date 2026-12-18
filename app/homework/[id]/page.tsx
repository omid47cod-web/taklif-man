
'use client'

import { useCallback, useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

type Homework = {
  id: string
  title: string
  due_date: string | null
  content: string | null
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
  if (!date?.trim()) return 'بدون تاریخ'
  return date.trim()
}

export default function HomeworkDetailPage() {
  const router = useRouter()
  const params = useParams<{ id: string }>()
  const id = params.id

  const [homework, setHomework] = useState<Homework | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  const loadHomework = useCallback(async () => {
    setLoading(true)
    setError(false)

    try {
      const supabase = createClient()

      const { data, error: supabaseError } = await supabase
        .from('homework')
        .select('id, title, due_date, content, is_red, created_at')
        .eq('id', id)
        .single()

      if (supabaseError || !data) {
        setError(true)
        return
      }

      setHomework(data as Homework)
    } catch {
      setError(true)
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => {
    if (!id) return

    const student = localStorage.getItem('taklif-man-student')

    if (!student) {
      router.replace('/register')
      return
    }

    void loadHomework()
  }, [id, router, loadHomework])

  return (
    <main className="homework-detail-page" dir="rtl">
      <div className="ambient ambient-one" aria-hidden="true" />
      <div className="ambient ambient-two" aria-hidden="true" />
      <div className="ambient ambient-three" aria-hidden="true" />

      <div className="background-grid" aria-hidden="true" />

      <div className="container">
        <header className="topbar">
          <button
            type="button"
            className="back-button glass"
            onClick={() => router.back()}
            aria-label="بازگشت"
          >
            <Icon name="back" />
          </button>

          <div className="brand">
            <div className="brand-logo">
              <Icon name="book" size={21} />
            </div>

            <div className="brand-text">
              <span className="brand-name">تکلیف من</span>
              <span className="brand-en">TAKLIF MAN</span>
            </div>
          </div>

          <div className="brand-status glass" aria-hidden="true">
            <span />
          </div>
        </header>

        <section className="page-heading">
          <div className="eyebrow">
            <span className="eyebrow-line" />
            فضای آموزشی شما
          </div>

          <div className="title-row">
            <div>
              <h1>
                جزئیات <span>تکلیف</span>
              </h1>

              <p>عنوان، مهلت و توضیحات تکلیف</p>
            </div>

            {!loading && !error && homework?.is_red && (
              <span className="important-badge">
                <Icon name="star" size={14} />
                تکلیف مهم
              </span>
            )}
          </div>
        </section>

        {loading ? (
          <section className="detail-panel glass" aria-label="در حال بارگذاری">
            <div className="skeleton-heading shimmer" />
            <div className="skeleton-title shimmer" />
            <div className="skeleton-date shimmer" />
            <div className="skeleton-divider" />
            <div className="skeleton-label shimmer" />
            <div className="skeleton-line shimmer" />
            <div className="skeleton-line medium shimmer" />
            <div className="skeleton-line short shimmer" />
          </section>
        ) : error || !homework ? (
          <section className="state-panel glass">
            <div className="state-icon">
              <Icon name="book" size={25} />
            </div>

            <h2>تکلیف پیدا نشد</h2>

            <p>
              این تکلیف ممکن است حذف شده باشد یا دیگر در دسترس نباشد.
            </p>

            <button
              type="button"
              className="primary-button"
              onClick={() => router.push('/homework')}
            >
              <Icon name="back" size={17} />
              بازگشت به فهرست تکالیف
            </button>

            <button
              type="button"
              className="retry-button glass"
              onClick={() => void loadHomework()}
            >
              <Icon name="refresh" size={15} />
              تلاش دوباره
            </button>
          </section>
        ) : (
          <>
            <article
              className={`detail-panel glass ${homework.is_red ? 'important-panel' : ''}`}
            >
              <div className="panel-highlight" aria-hidden="true" />

              <div className="panel-heading">
                <div className="panel-heading-icon">
                  <Icon
                    name={homework.is_red ? 'star' : 'book'}
                    size={20}
                  />
                </div>

                <div className="panel-heading-copy">
                  <span>اطلاعات تکلیف</span>
                  <small>ASSIGNMENT DETAILS</small>
                </div>

                <span className="panel-status">
                  <span />
                  ثبت‌شده
                </span>
              </div>

              <div className="title-section">
                <span className="section-label">عنوان تکلیف</span>
                <h2>{homework.title}</h2>
              </div>

              <div className="date-box glass-inner">
                <div className="date-icon">
                  <Icon name="calendar" size={20} />
                </div>

                <div className="date-content">
                  <span>مهلت انجام تکلیف</span>
                  <strong>{formatDate(homework.due_date)}</strong>
                </div>
              </div>

              <div className="section-divider">
                <span />
                <span className="divider-symbol">✦</span>
                <span />
              </div>

              <section className="content-section">
                <div className="content-heading">
                  <div className="content-heading-icon">
                    <Icon name="book" size={17} />
                  </div>

                  <h3>توضیحات تکلیف</h3>
                </div>

                {homework.content?.trim() ? (
                  <p className="homework-content glass-inner">{homework.content}</p>
                ) : (
                  <div className="no-content glass-inner">
                    <span className="no-content-mark">—</span>
                    <p>برای این تکلیف توضیحی ثبت نشده است.</p>
                  </div>
                )}
              </section>
            </article>

            <button
              type="button"
              className="bottom-back glass"
              onClick={() => router.push('/homework')}
            >
              <Icon name="back" size={18} />
              <span>بازگشت به فهرست تکالیف</span>
              <Icon name="arrow" size={16} />
            </button>
          </>
        )}

        <footer className="footer">
          <div className="footer-rule" />

          <div className="footer-brand">
            <span>✦</span>
            تکلیف من
          </div>

          <p>همه تکالیف کلاس، ساده و همیشه در دسترس.</p>
        </footer>
      </div>

      <style jsx>{`
        .homework-detail-page {
          --navy: #173b50;
          --teal: #0d9488;
          --teal-dark: #087e76;
          --text: #193748;
          --muted: #71818a;
          --glass: rgba(255, 255, 255, 0.62);
          --glass-strong: rgba(255, 255, 255, 0.76);
          --glass-border: rgba(255, 255, 255, 0.88);

          position: relative;
          isolation: isolate;
          min-height: 100vh;
          overflow: hidden;
          padding: 22px 18px 28px;
          background:
            radial-gradient(ellipse at 12% 12%, rgba(117, 216, 202, 0.22), transparent 38%),
            radial-gradient(ellipse at 90% 42%, rgba(154, 203, 224, 0.22), transparent 36%),
            linear-gradient(145deg, #f5fafb 0%, #edf5f6 48%, #f6f9fa 100%);
          color: var(--text);
          font-family: var(--font-vazirmatn), Tahoma, sans-serif;
        }

        .ambient {
          position: absolute;
          z-index: -1;
          border-radius: 50%;
          pointer-events: none;
          filter: blur(2px);
        }

        .ambient-one {
          top: -145px;
          right: -115px;
          width: 390px;
          height: 390px;
          background: radial-gradient(circle, rgba(45, 183, 163, 0.22), rgba(45, 183, 163, 0));
        }

        .ambient-two {
          top: 430px;
          left: -190px;
          width: 410px;
          height: 410px;
          background: radial-gradient(circle, rgba(106, 171, 211, 0.19), rgba(106, 171, 211, 0));
        }

        .ambient-three {
          right: 35%;
          bottom: -260px;
          width: 480px;
          height: 480px;
          background: radial-gradient(circle, rgba(130, 214, 196, 0.15), transparent 70%);
        }

        .background-grid {
          position: absolute;
          z-index: -1;
          inset: 0;
          opacity: 0.18;
          pointer-events: none;
          background-image: radial-gradient(rgba(44, 113, 123, 0.22) 0.7px, transparent 0.7px);
          background-size: 19px 19px;
          mask-image: linear-gradient(to bottom, black, transparent 78%);
        }

        .glass {
          background: var(--glass);
          border: 1px solid var(--glass-border);
          box-shadow:
            0 12px 36px rgba(34, 83, 94, 0.07),
            0 2px 7px rgba(34, 83, 94, 0.035),
            inset 0 1px 0 rgba(255, 255, 255, 0.9);
          -webkit-backdrop-filter: blur(22px) saturate(155%);
          backdrop-filter: blur(22px) saturate(155%);
        }

        .glass-inner {
          background: rgba(255, 255, 255, 0.43);
          border: 1px solid rgba(255, 255, 255, 0.8);
          box-shadow:
            inset 0 1px 0 rgba(255, 255, 255, 0.8),
            0 5px 16px rgba(41, 88, 97, 0.035);
          -webkit-backdrop-filter: blur(14px);
          backdrop-filter: blur(14px);
        }

        .container {
          position: relative;
          width: 100%;
          max-width: 660px;
          margin: 0 auto;
        }

        .topbar {
          display: flex;
          align-items: center;
          gap: 12px;
          min-height: 46px;
        }

        .back-button {
          display: grid;
          flex-shrink: 0;
          place-items: center;
          width: 42px;
          height: 42px;
          padding: 0;
          color: var(--navy);
          border-radius: 14px;
          cursor: pointer;
          transition: transform 0.2s, background 0.2s, box-shadow 0.2s;
        }

        .back-button:hover {
          transform: translateY(-2px);
          background: rgba(255, 255, 255, 0.88);
          box-shadow: 0 9px 20px rgba(25, 85, 94, 0.1);
        }

        .brand {
          display: flex;
          align-items: center;
          gap: 9px;
          margin-right: auto;
        }

        .brand-logo {
          display: grid;
          place-items: center;
          width: 42px;
          height: 42px;
          color: #fff;
          background: linear-gradient(145deg, #1d5269, #0d9488);
          border: 1px solid rgba(255, 255, 255, 0.45);
          border-radius: 14px;
          box-shadow:
            0 7px 17px rgba(13, 148, 136, 0.2),
            inset 0 1px 0 rgba(255, 255, 255, 0.3);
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
          display: grid;
          place-items: center;
          width: 31px;
          height: 31px;
          border-radius: 50%;
        }

        .brand-status span {
          width: 7px;
          height: 7px;
          background: var(--teal);
          border-radius: 50%;
          box-shadow: 0 0 0 4px rgba(13, 148, 136, 0.11);
        }

        .page-heading {
          padding: 37px 0 25px;
        }

        .eyebrow {
          display: flex;
          align-items: center;
          gap: 8px;
          color: var(--teal);
          font-size: 11px;
          font-weight: 800;
        }

        .eyebrow-line {
          width: 20px;
          height: 2px;
          background: var(--teal);
          border-radius: 2px;
          box-shadow: 0 0 8px rgba(13, 148, 136, 0.3);
        }

        .title-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin-top: 9px;
        }

        .title-row h1 {
          margin: 0;
          color: var(--navy);
          font-size: clamp(27px, 6vw, 34px);
          font-weight: 900;
          line-height: 1.55;
          letter-spacing: -0.6px;
        }

        .title-row h1 span {
          color: var(--teal);
          text-shadow: 0 5px 20px rgba(13, 148, 136, 0.12);
        }

        .title-row p {
          margin: 3px 0 0;
          color: var(--muted);
          font-size: 11px;
          line-height: 1.9;
        }

        .important-badge {
          display: inline-flex;
          flex-shrink: 0;
          align-items: center;
          gap: 5px;
          padding: 7px 10px;
          color: #a66f1c;
          background: rgba(255, 244, 220, 0.78);
          border: 1px solid rgba(236, 207, 151, 0.75);
          border-radius: 10px;
          box-shadow: 0 5px 15px rgba(166, 111, 28, 0.07);
          font-size: 10px;
          font-weight: 800;
          white-space: nowrap;
          -webkit-backdrop-filter: blur(12px);
          backdrop-filter: blur(12px);
        }

        .detail-panel {
          position: relative;
          overflow: hidden;
          padding: 20px;
          border-radius: 22px;
          animation: enter 0.35s ease both;
        }

        .panel-highlight {
          position: absolute;
          top: 0;
          right: 10%;
          left: 10%;
          height: 1px;
          background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 1), transparent);
          pointer-events: none;
        }

        .important-panel {
          background:
            linear-gradient(145deg, rgba(255, 252, 243, 0.85), rgba(255, 255, 255, 0.61));
          border-color: rgba(238, 215, 174, 0.8);
          box-shadow:
            0 15px 40px rgba(142, 111, 48, 0.07),
            inset 0 1px 0 rgba(255, 255, 255, 0.95);
        }

        .panel-heading {
          display: flex;
          align-items: center;
          gap: 10px;
          padding-bottom: 15px;
          border-bottom: 1px solid rgba(220, 233, 234, 0.75);
        }

        .panel-heading-icon {
          display: grid;
          flex-shrink: 0;
          place-items: center;
          width: 40px;
          height: 40px;
          color: var(--teal);
          background: rgba(220, 244, 239, 0.78);
          border: 1px solid rgba(255, 255, 255, 0.85);
          border-radius: 13px;
          box-shadow: 0 5px 14px rgba(13, 148, 136, 0.08);
        }

        .important-panel .panel-heading-icon {
          color: #b17b24;
          background: rgba(255, 239, 205, 0.85);
        }

        .panel-heading-copy {
          display: flex;
          flex: 1;
          flex-direction: column;
          gap: 3px;
          min-width: 0;
        }

        .panel-heading-copy > span {
          color: var(--navy);
          font-size: 12px;
          font-weight: 900;
        }

        .panel-heading-copy small {
          color: #7c929b;
          font-family: Arial, sans-serif;
          font-size: 8px;
          letter-spacing: 1.2px;
          direction: ltr;
          text-align: right;
        }

        .panel-status {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          color: #84949a;
          font-size: 9px;
          white-space: nowrap;
        }

        .panel-status > span {
          width: 6px;
          height: 6px;
          background: var(--teal);
          border-radius: 50%;
          box-shadow: 0 0 0 3px rgba(13, 148, 136, 0.1);
        }

        .title-section {
          padding: 21px 1px 0;
        }

        .section-label {
          display: block;
          margin-bottom: 7px;
          color: var(--teal);
          font-size: 10px;
          font-weight: 800;
        }

        .important-panel .section-label {
          color: #a77b31;
        }

        .title-section h2 {
          margin: 0;
          color: var(--navy);
          font-size: clamp(19px, 4.8vw, 24px);
          line-height: 1.9;
          font-weight: 900;
          overflow-wrap: anywhere;
        }

        .date-box {
          display: flex;
          align-items: center;
          gap: 11px;
          margin-top: 18px;
          padding: 13px;
          border-radius: 15px;
        }

        .important-panel .date-box {
          background: rgba(255, 248, 231, 0.58);
          border-color: rgba(243, 225, 188, 0.75);
        }

        .date-icon {
          display: grid;
          flex-shrink: 0;
          place-items: center;
          width: 40px;
          height: 40px;
          color: var(--teal);
          background: rgba(220, 242, 238, 0.85);
          border: 1px solid rgba(255, 255, 255, 0.8);
          border-radius: 12px;
        }

        .important-panel .date-icon {
          color: #b17b24;
          background: rgba(255, 239, 205, 0.9);
        }

        .date-content {
          display: flex;
          flex-direction: column;
          gap: 4px;
          min-width: 0;
        }

        .date-content span {
          color: #7e9298;
          font-size: 10px;
        }

        .date-content strong {
          color: var(--navy);
          font-size: 12px;
          font-weight: 800;
          overflow-wrap: anywhere;
        }

        .section-divider {
          display: flex;
          align-items: center;
          gap: 10px;
          margin: 22px 0;
        }

        .section-divider > span:not(.divider-symbol) {
          flex: 1;
          height: 1px;
          background: linear-gradient(90deg, transparent, rgba(206, 224, 226, 0.9), transparent);
        }

        .divider-symbol {
          color: var(--teal);
          font-size: 11px;
          text-shadow: 0 2px 8px rgba(13, 148, 136, 0.2);
        }

        .content-section {
          min-width: 0;
        }

        .content-heading {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 12px;
        }

        .content-heading-icon {
          display: grid;
          flex-shrink: 0;
          place-items: center;
          width: 31px;
          height: 31px;
          color: var(--teal);
          background: rgba(225, 244, 240, 0.8);
          border: 1px solid rgba(255, 255, 255, 0.85);
          border-radius: 10px;
        }

        .content-heading h3 {
          margin: 0;
          color: var(--navy);
          font-size: 12px;
          font-weight: 900;
        }

        .homework-content {
          margin: 0;
          padding: 15px;
          color: #536b75;
          border-radius: 14px;
          font-size: 12px;
          line-height: 2.25;
          white-space: pre-wrap;
          overflow-wrap: anywhere;
        }

        .important-panel .homework-content {
          background: rgba(255, 253, 248, 0.63);
          border-color: rgba(242, 230, 207, 0.8);
        }

        .no-content {
          display: flex;
          align-items: center;
          gap: 9px;
          padding: 14px;
          color: #84949a;
          border: 1px dashed rgba(190, 214, 215, 0.9);
          border-radius: 13px;
        }

        .no-content-mark {
          color: var(--teal);
          font-size: 17px;
        }

        .no-content p {
          margin: 0;
          font-size: 11px;
          line-height: 1.9;
        }

        .bottom-back {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          width: 100%;
          min-height: 47px;
          margin-top: 12px;
          padding: 10px 13px;
          color: var(--navy);
          border-radius: 13px;
          font-family: inherit;
          font-size: 11px;
          font-weight: 800;
          cursor: pointer;
          transition: transform 0.2s, background 0.2s, box-shadow 0.2s;
        }

        .bottom-back:hover {
          transform: translateY(-2px);
          background: rgba(255, 255, 255, 0.88);
          box-shadow: 0 12px 25px rgba(34, 83, 94, 0.1);
        }

        .bottom-back span {
          flex: 0 1 auto;
        }

        .bottom-back :global(svg:last-child) {
          margin-right: auto;
          color: var(--teal);
          opacity: 0.7;
        }

        .state-panel {
          display: flex;
          align-items: center;
          flex-direction: column;
          padding: 34px 18px;
          border-radius: 21px;
          text-align: center;
          animation: enter 0.3s ease both;
        }

        .state-icon {
          display: grid;
          place-items: center;
          width: 51px;
          height: 51px;
          margin-bottom: 14px;
          color: var(--teal);
          background: rgba(220, 244, 239, 0.85);
          border: 1px solid rgba(255, 255, 255, 0.9);
          border-radius: 16px;
          box-shadow: 0 7px 20px rgba(13, 148, 136, 0.1);
        }

        .state-panel h2 {
          margin: 0;
          color: var(--navy);
          font-size: 15px;
          font-weight: 900;
        }

        .state-panel p {
          max-width: 340px;
          margin: 9px 0 0;
          color: #829198;
          font-size: 11px;
          line-height: 2;
        }

        .primary-button,
        .retry-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          min-height: 41px;
          margin-top: 17px;
          padding: 0 15px;
          border-radius: 12px;
          font-family: inherit;
          font-size: 11px;
          cursor: pointer;
          transition: transform 0.2s, box-shadow 0.2s, background 0.2s;
        }

        .primary-button {
          color: #fff;
          background: linear-gradient(135deg, #159e91, #087e76);
          border: 1px solid rgba(255, 255, 255, 0.5);
          box-shadow: 0 7px 18px rgba(13, 148, 136, 0.2);
          font-weight: 800;
        }

        .primary-button:hover {
          transform: translateY(-2px);
          box-shadow: 0 10px 23px rgba(13, 148, 136, 0.27);
        }

        .retry-button {
          margin-top: 9px;
          color: var(--navy);
          font-weight: 700;
        }

        .retry-button:hover {
          background: rgba(255, 255, 255, 0.9);
        }

        .skeleton-heading,
        .skeleton-title,
        .skeleton-date,
        .skeleton-label,
        .skeleton-line {
          background: linear-gradient(
            100deg,
            rgba(225, 237, 237, 0.65) 25%,
            rgba(255, 255, 255, 0.85) 50%,
            rgba(225, 237, 237, 0.65) 75%
          );
          background-size: 200% 100%;
          animation: shimmer 1.5s ease-in-out infinite;
          border: 1px solid rgba(255, 255, 255, 0.65);
          border-radius: 8px;
        }

        .skeleton-heading {
          width: 42%;
          height: 37px;
          margin-bottom: 22px;
        }

        .skeleton-title {
          width: 65%;
          height: 23px;
          margin-bottom: 20px;
        }

        .skeleton-date {
          height: 57px;
          margin-bottom: 20px;
        }

        .skeleton-divider {
          height: 1px;
          margin-bottom: 21px;
          background: rgba(213, 228, 229, 0.8);
        }

        .skeleton-label {
          width: 32%;
          height: 13px;
          margin-bottom: 15px;
        }

        .skeleton-line {
          width: 100%;
          height: 11px;
          margin-bottom: 11px;
        }

        .skeleton-line.medium {
          width: 82%;
        }

        .skeleton-line.short {
          width: 55%;
        }

        .footer {
          display: flex;
          align-items: center;
          flex-direction: column;
          margin-top: 32px;
          text-align: center;
        }

        .footer-rule {
          width: 100%;
          height: 1px;
          margin-bottom: 17px;
          background: linear-gradient(
            90deg,
            transparent,
            rgba(180, 209, 211, 0.9),
            transparent
          );
        }

        .footer-brand {
          display: flex;
          align-items: center;
          gap: 6px;
          color: var(--navy);
          font-size: 11px;
          font-weight: 900;
        }

        .footer-brand span {
          color: var(--teal);
          font-size: 12px;
        }

        .footer p {
          margin: 6px 0 0;
          color: #94a1a5;
          font-size: 10px;
          line-height: 1.8;
        }

        button:focus-visible {
          outline: 3px solid rgba(13, 148, 136, 0.35);
          outline-offset: 3px;
        }

        @keyframes shimmer {
          to {
            background-position: -200% 0;
          }
        }

        @keyframes enter {
          from {
            opacity: 0;
            transform: translateY(7px);
          }

          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @media (min-width: 600px) {
          .homework-detail-page {
            padding-top: 27px;
          }

          .page-heading {
            padding-top: 40px;
            padding-bottom: 27px;
          }

          .detail-panel {
            padding: 23px;
          }

          .title-section {
            padding-top: 23px;
          }
        }

        @media (max-width: 420px) {
          .homework-detail-page {
            padding: 15px 12px 20px;
          }

          .page-heading {
            padding-top: 29px;
            padding-bottom: 21px;
          }

          .title-row {
            align-items: flex-start;
          }

          .title-row h1 {
            font-size: 28px;
          }

          .title-row p {
            max-width: 235px;
            font-size: 10px;
          }

          .important-badge {
            gap: 4px;
            padding: 5px 7px;
            font-size: 9px;
          }

          .detail-panel {
            padding: 15px;
            border-radius: 19px;
          }

          .title-section h2 {
            font-size: 19px;
          }

          .date-box {
            padding: 11px;
          }

          .homework-content {
            padding: 12px;
            font-size: 11px;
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
