
'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase'

type Homework = {
  id: string
  title: string
  due_date: string
  content: string
  is_red: boolean
  created_at: string
}

function Icon({
  name,
  size = 20,
}: {
  name: 'arrow' | 'calendar' | 'book' | 'star' | 'alert' | 'refresh' | 'check'
  size?: number
}) {
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    'aria-hidden': true as const,
  }

  switch (name) {
    case 'arrow':
      return (
        <svg {...common}>
          <path
            d="M5 12H19M13 6L19 12L13 18"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )

    case 'calendar':
      return (
        <svg {...common}>
          <rect
            x="3.5"
            y="5"
            width="17"
            height="16"
            rx="3"
            stroke="currentColor"
            strokeWidth="1.7"
          />
          <path
            d="M7.5 3.5V7M16.5 3.5V7M3.5 10H20.5"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
        </svg>
      )

    case 'book':
      return (
        <svg {...common}>
          <path
            d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20V19H6.5A2.5 2.5 0 0 0 4 21.5V5.5Z"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <path
            d="M4 5.5V21.5M8 7H16M8 11H15"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
        </svg>
      )

    case 'star':
      return (
        <svg {...common}>
          <path
            d="M12 3.5L14.6 9.1L20.5 9.8L16.1 13.8L17.3 19.7L12 16.7L6.7 19.7L7.9 13.8L3.5 9.8L9.4 9.1L12 3.5Z"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
        </svg>
      )

    case 'alert':
      return (
        <svg {...common}>
          <circle
            cx="12"
            cy="12"
            r="9"
            stroke="currentColor"
            strokeWidth="1.7"
          />
          <path
            d="M12 7.5V12.5M12 16.5H12.01"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      )

    case 'refresh':
      return (
        <svg {...common}>
          <path
            d="M20 7V12H15M4 17V12H9"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M5.6 9A7 7 0 0 1 18 6L20 12M4 12L6 18A7 7 0 0 0 18.4 15"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )

    case 'check':
      return (
        <svg {...common}>
          <path
            d="M5 12.5L9.5 17L19 7"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )
  }
}

function formatDate(date: string | null | undefined) {
  if (!date?.trim()) return 'تاریخ مشخص نشده'

  const value = date.trim()
  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})$/)

  if (!match) return value

  const [, year, month, day] = match
  return `${day}/${month}/${year}`
}

export default function TomorrowHomeworkDetailPage() {
  const router = useRouter()
  const params = useParams()

  const id = params.id as string

  const [homework, setHomework] = useState<Homework | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const student = localStorage.getItem('taklif-man-student')

    if (!student) {
      router.replace('/register')
      return
    }

    async function loadHomework() {
      try {
        const supabase = createClient()

        const {
          data: tomorrowItem,
          error: tomorrowError,
        } = await supabase
          .from('tomorrow_homework')
          .select('homework_id')
          .eq('homework_id', id)
          .maybeSingle()

        if (tomorrowError || !tomorrowItem) {
          setError('این تکلیف در فهرست تکالیف جلسه بعد وجود ندارد.')
          setLoading(false)
          return
        }

        const {
          data,
          error: homeworkError,
        } = await supabase
          .from('homework')
          .select('id, title, due_date, content, is_red, created_at')
          .eq('id', id)
          .single()

        if (homeworkError || !data) {
          setError('این تکلیف پیدا نشد.')
          setLoading(false)
          return
        }

        setHomework(data)
        setLoading(false)
      } catch (err) {
        console.error('Failed to load tomorrow homework detail:', err)
        setError('دریافت اطلاعات تکلیف با مشکل مواجه شد.')
        setLoading(false)
      }
    }

    void loadHomework()
  }, [id, router])

  function handleBack() {
    router.push('/tomorrow-homework')
  }

  if (loading) {
    return (
      <main className="page" dir="rtl">
        <div className="loader-container">
          <div className="loader-ring" />
          <p>در حال دریافت تکلیف...</p>
        </div>

        <style jsx>{`
          .page {
            position: relative;
            display: flex;
            align-items: center;
            justify-content: center;
            min-height: 100vh;
            overflow: hidden;
            padding: 20px;
            background:
              radial-gradient(ellipse at 12% 15%, rgba(91, 190, 175, 0.2), transparent 36%),
              radial-gradient(ellipse at 90% 85%, rgba(104, 169, 204, 0.15), transparent 35%),
              linear-gradient(135deg, #f4faf9, #edf5f7);
            color: #173b50;
            font-family: inherit;
          }

          .page::before,
          .page::after {
            position: absolute;
            width: 260px;
            height: 260px;
            border-radius: 50%;
            content: '';
            filter: blur(65px);
            pointer-events: none;
          }

          .page::before {
            top: 8%;
            right: 12%;
            background: rgba(45, 174, 157, 0.12);
          }

          .page::after {
            bottom: 8%;
            left: 12%;
            background: rgba(87, 153, 190, 0.1);
          }

          .loader-container {
            position: relative;
            z-index: 1;
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 17px;
            padding: 34px 45px;
            border: 1px solid rgba(255, 255, 255, 0.85);
            border-radius: 25px;
            background: rgba(255, 255, 255, 0.58);
            box-shadow:
              0 18px 50px rgba(35, 90, 100, 0.08),
              inset 0 1px 0 rgba(255, 255, 255, 0.95);
            backdrop-filter: blur(22px) saturate(150%);
            -webkit-backdrop-filter: blur(22px) saturate(150%);
          }

          .loader-ring {
            width: 43px;
            height: 43px;
            border: 3px solid rgba(13, 148, 136, 0.13);
            border-top-color: #0d9488;
            border-radius: 50%;
            animation: spin 0.8s linear infinite;
          }

          p {
            margin: 0;
            color: #71858e;
            font-size: 13px;
          }

          @keyframes spin {
            to {
              transform: rotate(360deg);
            }
          }

          @media (prefers-reduced-motion: reduce) {
            .loader-ring {
              animation-duration: 2s;
            }
          }
        `}</style>
      </main>
    )
  }

  if (error || !homework) {
    return (
      <main className="page" dir="rtl">
        <div className="container">
          <button
            type="button"
            className="back-button"
            onClick={handleBack}
          >
            <Icon name="arrow" size={18} />
            بازگشت
          </button>

          <section className="empty-card">
            <div className="empty-icon">
              <Icon name="alert" size={27} />
            </div>

            <span className="error-label">مشکلی پیش آمده</span>

            <h2>تکلیف پیدا نشد</h2>

            <p>
              {error || 'ممکن است این تکلیف حذف شده باشد.'}
            </p>

            <button
              type="button"
              className="return-button"
              onClick={handleBack}
            >
              مشاهده تکالیف جلسه بعد
              <Icon name="arrow" size={16} />
            </button>
          </section>
        </div>

        <style jsx>{`
          .page {
            position: relative;
            isolation: isolate;
            min-height: 100vh;
            overflow: hidden;
            padding: 25px 18px 35px;
            background:
              radial-gradient(ellipse at 10% 5%, rgba(73, 181, 164, 0.19), transparent 35%),
              radial-gradient(ellipse at 95% 90%, rgba(95, 157, 195, 0.16), transparent 34%),
              linear-gradient(145deg, #f4faf9 0%, #edf5f7 55%, #f6f9fb 100%);
            color: #173b50;
            font-family: inherit;
          }

          .page::before,
          .page::after {
            position: fixed;
            z-index: -1;
            width: 300px;
            height: 300px;
            border-radius: 50%;
            content: '';
            filter: blur(75px);
            pointer-events: none;
          }

          .page::before {
            top: 10%;
            right: -100px;
            background: rgba(13, 148, 136, 0.1);
          }

          .page::after {
            bottom: 5%;
            left: -100px;
            background: rgba(76, 147, 188, 0.1);
          }

          .container {
            width: 100%;
            max-width: 680px;
            margin: 0 auto;
          }

          .back-button {
            display: inline-flex;
            align-items: center;
            gap: 9px;
            min-height: 42px;
            padding: 0 15px;
            margin-bottom: 24px;
            border: 1px solid rgba(255, 255, 255, 0.9);
            border-radius: 14px;
            background: rgba(255, 255, 255, 0.58);
            color: #315568;
            cursor: pointer;
            font-family: inherit;
            font-size: 12px;
            font-weight: 750;
            box-shadow:
              0 5px 18px rgba(31, 78, 91, 0.055),
              inset 0 1px 0 rgba(255, 255, 255, 0.95);
            backdrop-filter: blur(15px);
            -webkit-backdrop-filter: blur(15px);
            transition: 0.22s ease;
          }

          .back-button :global(svg) {
            transform: rotate(180deg);
          }

          .back-button:hover {
            border-color: rgba(13, 148, 136, 0.35);
            background: rgba(255, 255, 255, 0.82);
            color: #087f76;
            transform: translateY(-2px);
          }

          .empty-card {
            position: relative;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            min-height: 330px;
            padding: 35px 22px;
            overflow: hidden;
            border: 1px solid rgba(255, 255, 255, 0.88);
            border-radius: 27px;
            background: rgba(255, 255, 255, 0.62);
            text-align: center;
            box-shadow:
              0 20px 55px rgba(32, 79, 91, 0.075),
              inset 0 1px 0 rgba(255, 255, 255, 0.95),
              inset 0 -1px 0 rgba(255, 255, 255, 0.45);
            backdrop-filter: blur(24px) saturate(155%);
            -webkit-backdrop-filter: blur(24px) saturate(155%);
          }

          .empty-card::before {
            position: absolute;
            top: 0;
            right: 12%;
            left: 12%;
            height: 1px;
            background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 1), transparent);
            content: '';
          }

          .empty-icon {
            display: flex;
            align-items: center;
            justify-content: center;
            width: 65px;
            height: 65px;
            margin-bottom: 18px;
            border: 1px solid rgba(222, 155, 137, 0.25);
            border-radius: 21px;
            background: rgba(255, 238, 232, 0.76);
            color: #bd705c;
            box-shadow:
              0 8px 22px rgba(189, 112, 92, 0.09),
              inset 0 1px 0 rgba(255, 255, 255, 0.9);
          }

          .error-label {
            margin-bottom: 6px;
            color: #bd705c;
            font-size: 10px;
            font-weight: 850;
          }

          h2 {
            margin: 0;
            color: #173b50;
            font-size: 20px;
            font-weight: 850;
          }

          p {
            max-width: 360px;
            margin: 10px 0 0;
            color: #71858e;
            font-size: 12px;
            line-height: 2;
          }

          .return-button {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 9px;
            margin-top: 23px;
            padding: 13px 18px;
            border: 1px solid rgba(13, 148, 136, 0.2);
            border-radius: 14px;
            background: rgba(224, 244, 240, 0.75);
            color: #087f76;
            cursor: pointer;
            font-family: inherit;
            font-size: 12px;
            font-weight: 800;
            box-shadow:
              0 5px 16px rgba(13, 148, 136, 0.07),
              inset 0 1px 0 rgba(255, 255, 255, 0.9);
            backdrop-filter: blur(12px);
            -webkit-backdrop-filter: blur(12px);
            transition: 0.2s ease;
          }

          .return-button :global(svg) {
            transform: rotate(180deg);
          }

          .return-button:hover {
            background: rgba(210, 239, 233, 0.95);
            transform: translateY(-2px);
          }

          button:focus-visible {
            outline: 3px solid rgba(13, 148, 136, 0.35);
            outline-offset: 3px;
          }

          @media (max-width: 480px) {
            .page {
              padding: 18px 13px 29px;
            }

            .empty-card {
              min-height: 300px;
              border-radius: 23px;
            }
          }

          @media (prefers-reduced-motion: reduce) {
            *,
            *::before,
            *::after {
              animation-duration: 0.01ms !important;
              transition-duration: 0.01ms !important;
              scroll-behavior: auto !important;
            }
          }
        `}</style>
      </main>
    )
  }

  return (
    <main className="page" dir="rtl">
      <div className="container">
        <header className="topbar">
          <button
            type="button"
            className="back-button"
            onClick={handleBack}
            aria-label="بازگشت به تکالیف جلسه بعد"
          >
            <Icon name="arrow" size={18} />
            بازگشت
          </button>

          <div className="topbar-label">
            <span className="topbar-dot" />
            تکالیف جلسه بعد
          </div>
        </header>

        <div className="brand-line">
          <span className="brand-mark" />
          <span>TAKLIF MAN</span>
        </div>

        <div className="page-heading">
          <span className="eyebrow">جزئیات تکلیف</span>
          <h1>شرح و توضیحات تکلیف</h1>
          <p>اطلاعات تکلیف را با دقت بررسی کن.</p>
        </div>

        <article
          className={`detail-card ${
            homework.is_red ? 'important-card' : ''
          }`}
        >
          <div className="card-accent" />

          <div className="detail-content">
            <div className="detail-meta">
              <span className="detail-meta-label">
                <Icon name="book" size={14} />
                تکلیف جلسه بعد
              </span>

              {homework.is_red && (
                <span className="important-badge">
                  <Icon name="star" size={12} />
                  تکلیف مهم
                </span>
              )}
            </div>

            <h2 className="homework-title">
              {homework.title}
            </h2>

            <div className="date-box">
              <div className="date-icon">
                <Icon name="calendar" size={21} />
              </div>

              <div className="date-content">
                <span>مهلت انجام تکلیف</span>
                <strong>{formatDate(homework.due_date)}</strong>
              </div>
            </div>

            <div className="divider" />

            <section className="text-section">
              <div className="section-title">
                <span className="section-icon">
                  <Icon name="book" size={17} />
                </span>

                <h3>متن تکلیف</h3>
              </div>

              <div className="detail-text">
                {homework.content ? (
                  homework.content.split('\n').map((line, index) => (
                    <p key={index}>
                      {line || '\u00A0'}
                    </p>
                  ))
                ) : (
                  <p className="no-content">
                    توضیحی برای این تکلیف ثبت نشده است.
                  </p>
                )}
              </div>
            </section>
          </div>
        </article>

        <div className="bottom-info">
          <span className="info-icon">
            <Icon name="check" size={16} />
          </span>
          <span>برای جلسه بعد با آمادگی کامل حاضر شو.</span>
        </div>

        <button
          type="button"
          className="bottom-button"
          onClick={handleBack}
        >
          <Icon name="arrow" size={17} />
          بازگشت به تکالیف جلسه بعد
        </button>

        <footer>
          <span className="footer-mark" />
          <span>تکلیف من</span>
          <span className="footer-mark" />
        </footer>
      </div>

      <style jsx>{`
        .page {
          position: relative;
          isolation: isolate;
          min-height: 100vh;
          overflow: hidden;
          padding: 27px 18px 40px;
          background:
            radial-gradient(ellipse at 8% 8%, rgba(74, 183, 165, 0.2), transparent 35%),
            radial-gradient(ellipse at 92% 88%, rgba(93, 157, 198, 0.16), transparent 36%),
            radial-gradient(ellipse at 55% 45%, rgba(255, 255, 255, 0.7), transparent 60%),
            linear-gradient(140deg, #f4faf9 0%, #edf5f7 50%, #f7fafb 100%);
          color: #173b50;
          font-family: inherit;
        }

        .page::before,
        .page::after {
          position: fixed;
          z-index: -1;
          width: 340px;
          height: 340px;
          border-radius: 50%;
          content: '';
          filter: blur(85px);
          pointer-events: none;
        }

        .page::before {
          top: 12%;
          right: -130px;
          background: rgba(13, 148, 136, 0.11);
        }

        .page::after {
          bottom: 5%;
          left: -130px;
          background: rgba(83, 151, 194, 0.12);
        }

        .container {
          position: relative;
          z-index: 1;
          width: 100%;
          max-width: 680px;
          margin: 0 auto;
        }

        .topbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 25px;
        }

        .back-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          min-height: 42px;
          padding: 0 15px;
          border: 1px solid rgba(255, 255, 255, 0.9);
          border-radius: 14px;
          background: rgba(255, 255, 255, 0.56);
          color: #315568;
          cursor: pointer;
          font-family: inherit;
          font-size: 12px;
          font-weight: 750;
          box-shadow:
            0 5px 17px rgba(31, 78, 91, 0.055),
            inset 0 1px 0 rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(16px) saturate(145%);
          -webkit-backdrop-filter: blur(16px) saturate(145%);
          transition:
            transform 0.22s ease,
            background 0.22s ease,
            border-color 0.22s ease,
            color 0.22s ease;
        }

        .back-button :global(svg) {
          transform: rotate(180deg);
        }

        .back-button:hover {
          border-color: rgba(13, 148, 136, 0.32);
          background: rgba(255, 255, 255, 0.83);
          color: #087f76;
          transform: translateY(-2px);
        }

        .topbar-label {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          color: #71858e;
          font-size: 11px;
          font-weight: 750;
        }

        .topbar-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #0d9488;
          box-shadow: 0 0 0 4px rgba(13, 148, 136, 0.1);
        }

        .brand-line {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 13px;
          color: #66818d;
          font-size: 10px;
          font-weight: 850;
          letter-spacing: 0.14em;
        }

        .brand-mark {
          width: 25px;
          height: 3px;
          border-radius: 5px;
          background: linear-gradient(90deg, #0d9488, #65c5b5);
          box-shadow: 0 2px 7px rgba(13, 148, 136, 0.2);
        }

        .page-heading {
          margin-bottom: 25px;
        }

        .eyebrow {
          display: inline-block;
          margin-bottom: 6px;
          color: #0d9488;
          font-size: 11px;
          font-weight: 850;
        }

        .page-heading h1 {
          margin: 0;
          color: #173b50;
          font-size: clamp(23px, 5.5vw, 30px);
          line-height: 1.6;
          font-weight: 900;
          letter-spacing: -0.035em;
        }

        .page-heading p {
          margin: 5px 0 0;
          color: #7b8e96;
          font-size: 12px;
          line-height: 1.9;
        }

        .detail-card {
          position: relative;
          overflow: hidden;
          border: 1px solid rgba(255, 255, 255, 0.9);
          border-radius: 25px;
          background: rgba(255, 255, 255, 0.57);
          box-shadow:
            0 22px 60px rgba(29, 76, 89, 0.085),
            0 4px 14px rgba(29, 76, 89, 0.035),
            inset 0 1px 0 rgba(255, 255, 255, 0.98),
            inset 0 -1px 0 rgba(255, 255, 255, 0.55);
          backdrop-filter: blur(25px) saturate(165%);
          -webkit-backdrop-filter: blur(25px) saturate(165%);
        }

        .detail-card::before {
          position: absolute;
          top: 0;
          right: 8%;
          left: 8%;
          height: 1px;
          background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 1), transparent);
          content: '';
          pointer-events: none;
        }

        .important-card {
          border-color: rgba(228, 169, 151, 0.48);
          background: rgba(255, 250, 248, 0.64);
          box-shadow:
            0 22px 60px rgba(144, 85, 69, 0.075),
            0 4px 14px rgba(144, 85, 69, 0.035),
            inset 0 1px 0 rgba(255, 255, 255, 0.98);
        }

        .card-accent {
          height: 5px;
          background: linear-gradient(90deg, #0d9488, #55b8ac, #9ad8ce);
          box-shadow: 0 2px 12px rgba(13, 148, 136, 0.15);
        }

        .important-card .card-accent {
          background: linear-gradient(90deg, #bd705c, #e5a28e, #f0c5b6);
          box-shadow: 0 2px 12px rgba(189, 112, 92, 0.14);
        }

        .detail-content {
          padding: 27px;
        }

        .detail-meta {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 10px;
          margin-bottom: 17px;
        }

        .detail-meta-label {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          color: #0d9488;
          font-size: 11px;
          font-weight: 850;
        }

        .important-card .detail-meta-label {
          color: #bd705c;
        }

        .important-badge {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 7px 10px;
          border: 1px solid rgba(225, 163, 144, 0.28);
          border-radius: 10px;
          background: rgba(255, 235, 228, 0.75);
          color: #b96853;
          font-size: 10px;
          font-weight: 850;
          box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.9);
        }

        .homework-title {
          margin: 0;
          color: #173b50;
          font-size: clamp(19px, 4.5vw, 25px);
          line-height: 1.9;
          font-weight: 900;
          overflow-wrap: anywhere;
        }

        .date-box {
          position: relative;
          display: flex;
          align-items: center;
          gap: 13px;
          padding: 15px;
          margin-top: 23px;
          overflow: hidden;
          border: 1px solid rgba(255, 255, 255, 0.95);
          border-radius: 17px;
          background: rgba(233, 247, 244, 0.62);
          box-shadow:
            0 7px 20px rgba(13, 148, 136, 0.045),
            inset 0 1px 0 rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(14px);
          -webkit-backdrop-filter: blur(14px);
        }

        .date-box::after {
          position: absolute;
          top: 0;
          right: 0;
          width: 3px;
          height: 100%;
          background: linear-gradient(180deg, #0d9488, rgba(13, 148, 136, 0.12));
          content: '';
        }

        .important-card .date-box {
          border-color: rgba(255, 255, 255, 0.9);
          background: rgba(255, 242, 237, 0.66);
          box-shadow:
            0 7px 20px rgba(189, 112, 92, 0.045),
            inset 0 1px 0 rgba(255, 255, 255, 0.95);
        }

        .important-card .date-box::after {
          background: linear-gradient(180deg, #bd705c, rgba(189, 112, 92, 0.12));
        }

        .date-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 45px;
          height: 45px;
          flex-shrink: 0;
          border: 1px solid rgba(255, 255, 255, 0.9);
          border-radius: 14px;
          background: rgba(220, 242, 237, 0.85);
          color: #0d9488;
          box-shadow:
            0 4px 12px rgba(13, 148, 136, 0.07),
            inset 0 1px 0 rgba(255, 255, 255, 0.95);
        }

        .important-card .date-icon {
          background: rgba(255, 232, 224, 0.85);
          color: #bd705c;
        }

        .date-content {
          display: flex;
          flex-direction: column;
          gap: 5px;
        }

        .date-content span {
          color: #82949a;
          font-size: 10px;
          font-weight: 700;
        }

        .date-content strong {
          color: #173b50;
          font-size: 13px;
          font-weight: 900;
        }

        .divider {
          height: 1px;
          margin: 26px 0;
          background: linear-gradient(90deg, transparent, rgba(126, 160, 166, 0.22), transparent);
        }

        .section-title {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 16px;
        }

        .section-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 34px;
          height: 34px;
          border: 1px solid rgba(255, 255, 255, 0.95);
          border-radius: 12px;
          background: rgba(225, 244, 240, 0.8);
          color: #0d9488;
          box-shadow:
            0 4px 12px rgba(13, 148, 136, 0.055),
            inset 0 1px 0 rgba(255, 255, 255, 0.95);
        }

        .section-title h3 {
          margin: 0;
          color: #173b50;
          font-size: 14px;
          font-weight: 900;
        }

        .detail-text {
          padding: 17px 18px;
          border: 1px solid rgba(255, 255, 255, 0.85);
          border-radius: 16px;
          background: rgba(255, 255, 255, 0.39);
          color: #526c78;
          font-size: 13px;
          line-height: 2.3;
          overflow-wrap: anywhere;
          white-space: pre-wrap;
          box-shadow: inset 0 1px 5px rgba(47, 91, 101, 0.025);
        }

        .detail-text p {
          margin: 0 0 5px;
        }

        .detail-text p:last-child {
          margin-bottom: 0;
        }

        .detail-text .no-content {
          color: #8a9ba1;
          font-size: 12px;
        }

        .bottom-info {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          margin-top: 23px;
          color: #71858e;
          font-size: 11px;
          text-align: center;
        }

        .info-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 27px;
          height: 27px;
          flex-shrink: 0;
          border: 1px solid rgba(255, 255, 255, 0.9);
          border-radius: 9px;
          background: rgba(222, 243, 238, 0.75);
          color: #0d9488;
          box-shadow: 0 3px 10px rgba(13, 148, 136, 0.06);
        }

        .bottom-button {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          width: 100%;
          min-height: 51px;
          margin-top: 19px;
          padding: 12px 16px;
          border: 1px solid rgba(255, 255, 255, 0.95);
          border-radius: 15px;
          background: rgba(220, 243, 238, 0.72);
          color: #087f76;
          cursor: pointer;
          font-family: inherit;
          font-size: 12px;
          font-weight: 850;
          box-shadow:
            0 8px 22px rgba(13, 148, 136, 0.07),
            inset 0 1px 0 rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(15px);
          -webkit-backdrop-filter: blur(15px);
          transition:
            transform 0.22s ease,
            box-shadow 0.22s ease,
            background 0.22s ease;
        }

        .bottom-button :global(svg) {
          transform: rotate(180deg);
        }

        .bottom-button:hover {
          background: rgba(207, 238, 231, 0.92);
          box-shadow:
            0 12px 27px rgba(13, 148, 136, 0.11),
            inset 0 1px 0 rgba(255, 255, 255, 0.98);
          transform: translateY(-2px);
        }

        footer {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 11px;
          margin-top: 31px;
          color: #91a1a6;
          font-size: 10px;
          font-weight: 700;
        }

        .footer-mark {
          width: 18px;
          height: 2px;
          border-radius: 5px;
          background: linear-gradient(90deg, transparent, #a9cfca);
        }

        button:focus-visible {
          outline: 3px solid rgba(13, 148, 136, 0.35);
          outline-offset: 3px;
        }

        @media (max-width: 480px) {
          .page {
            padding: 19px 13px 30px;
          }

          .detail-content {
            padding: 20px 16px;
          }

          .topbar {
            margin-bottom: 21px;
          }

          .topbar-label {
            font-size: 10px;
          }

          .detail-card {
            border-radius: 21px;
          }

          .date-box {
            padding: 13px;
          }

          .detail-text {
            padding: 14px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          *,
          *::before,
          *::after {
            animation-duration: 0.01ms !important;
            transition-duration: 0.01ms !important;
            scroll-behavior: auto !important;
          }
        }
      `}</style>
    </main>
  )
}
