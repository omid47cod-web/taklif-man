
'use client'

import { type FormEvent, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase'

function RegisterIcon({
  name,
  size = 21,
}: {
  name: 'user' | 'phone' | 'shield' | 'arrow' | 'alert' | 'check'
  size?: number
}) {
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.7,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true as const,
  }

  switch (name) {
    case 'user':
      return (
        <svg {...common}>
          <circle cx="12" cy="8" r="4" />
          <path d="M5 21a7 7 0 0 1 14 0" />
        </svg>
      )

    case 'phone':
      return (
        <svg {...common}>
          <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.4 19.4 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.2 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.35 1.9.68 2.8a2 2 0 0 1-.45 2.11L8.07 9.93a16 16 0 0 0 6 6l1.3-1.27a2 2 0 0 1 2.11-.45c.9.33 1.84.56 2.8.68A2 2 0 0 1 22 16.92z" />
        </svg>
      )

    case 'shield':
      return (
        <svg {...common}>
          <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11z" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      )

    case 'arrow':
      return (
        <svg {...common}>
          <path d="M19 12H5m7-7-7 7 7 7" />
        </svg>
      )

    case 'alert':
      return (
        <svg {...common}>
          <path d="M12 9v4m0 4h.01" />
          <path d="M10.3 3.9 2.5 17.4A2 2 0 0 0 4.2 20h15.6a2 2 0 0 0 1.7-2.6L13.7 3.9a2 2 0 0 0-3.4 0z" />
        </svg>
      )

    case 'check':
      return (
        <svg {...common}>
          <path d="m5 12 4 4L19 6" />
        </svg>
      )
  }
}

export default function RegisterPage() {
  const router = useRouter()

  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function createStudentSession(mobile: string) {
    try {
      const response = await fetch('/api/student-session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ phone: mobile }),
      })

      if (!response.ok) {
        const data = await response.json().catch(() => null)
        console.error('CREATE STUDENT SESSION ERROR:', data)
        return false
      }

      return true
    } catch (sessionError) {
      console.error('CREATE STUDENT SESSION ERROR:', sessionError)
      return false
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (loading) return

    setError('')

    const name = fullName.trim()
    const mobile = phone.trim()

    if (name.length < 7) {
      setError('لطفاً نام و نام خانوادگی را کامل وارد کنید.')
      return
    }

    if (!/^09\d{9}$/.test(mobile)) {
      setError('شماره تماس باید با 09 شروع شود و دقیقاً 11 رقم باشد.')
      return
    }

    setLoading(true)

    try {
      const supabase = createClient()

      await supabase.auth.signOut({ scope: 'local' })

      const { error: insertError } = await supabase
        .from('students')
        .insert({
          full_name: name,
          phone: mobile,
        })

      if (insertError) {
        console.error('REGISTER STUDENT ERROR:', {
          code: insertError.code,
          message: insertError.message,
          details: insertError.details,
          hint: insertError.hint,
        })

        if (insertError.code === '23505') {
          setError('این شماره تماس قبلاً ثبت شده است.')
        } else {
          setError('ثبت اطلاعات انجام نشد. لطفاً دوباره تلاش کنید.')
        }

        return
      }

      const sessionCreated = await createStudentSession(mobile)

      if (!sessionCreated) {
        setError(
          'اطلاعات شما ثبت شده، اما ورود کامل نشد. صفحه را دوباره بارگذاری نکنید؛ لطفاً یک بار دیگر تلاش کنید یا با مدیریت تماس بگیرید.'
        )
        return
      }

      try {
        localStorage.setItem(
          'taklif-man-student',
          JSON.stringify({
            fullName: name,
            phone: mobile,
          })
        )
      } catch (storageError) {
        console.error('SAVE STUDENT DISPLAY DATA ERROR:', storageError)
      }

      router.replace('/')
      router.refresh()
    } catch (submitError) {
      console.error('REGISTER ERROR:', submitError)
      setError('ارتباط با سرور برقرار نشد. لطفاً دوباره تلاش کنید.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="register-page" dir="rtl">
      <div className="background-decoration decoration-one" />
      <div className="background-decoration decoration-two" />
      <div className="background-decoration decoration-three" />
      <div className="background-grid" />

      <div className="register-container">
        <header className="brand-header">
          <div className="brand-logo">
            <span>TM</span>
            <span className="logo-dot" />
          </div>

          <div className="brand-text">
            <span>سامانه تکالیف کلاس</span>
            <h1>تکلیف من</h1>
          </div>
        </header>

        <section className="register-card">
          <div className="card-shine" />

          <div className="card-heading">
            <div className="welcome-badge">
              <span className="welcome-icon">
                <RegisterIcon name="check" size={14} />
              </span>
              خوش آمدید
            </div>

            <h2>
              قبل از شروع،
              <br />
              خودت را معرفی کن.
            </h2>

            <p>
              اطلاعاتت را وارد کن تا بتوانی به تکالیف و امکانات کلاس دسترسی
              داشته باشی.
            </p>
          </div>

          <form className="register-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="fullName">نام و نام خانوادگی</label>

              <div className="input-wrapper">
                <span className="input-icon">
                  <RegisterIcon name="user" size={20} />
                </span>

                <input
                  id="fullName"
                  type="text"
                  value={fullName}
                  onChange={(event) => setFullName(event.target.value)}
                  placeholder="مثلاً امید اوقانی"
                  autoComplete="name"
                  autoFocus
                  required
                  maxLength={100}
                  disabled={loading}
                />

                {fullName.trim().length >= 7 && (
                  <span className="input-valid">
                    <RegisterIcon name="check" size={17} />
                  </span>
                )}
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="phone">شماره تماس</label>

              <div className="input-wrapper">
                <span className="input-icon">
                  <RegisterIcon name="phone" size={19} />
                </span>

                <input
                  id="phone"
                  type="tel"
                  inputMode="numeric"
                  maxLength={11}
                  value={phone}
                  onChange={(event) => {
                    const value = event.target.value
                      .replace(/[۰-۹]/g, (digit) =>
                        String('۰۱۲۳۴۵۶۷۸۹'.indexOf(digit))
                      )
                      .replace(/[٠-٩]/g, (digit) =>
                        String('٠١٢٣٤٥٦٧٨٩'.indexOf(digit))
                      )
                      .replace(/[^0-9]/g, '')
                      .slice(0, 11)

                    setPhone(value)
                  }}
                  placeholder="09123456789"
                  autoComplete="tel"
                  dir="ltr"
                  required
                  disabled={loading}
                />

                {phone.length === 11 && /^09\d{9}$/.test(phone) && (
                  <span className="input-valid">
                    <RegisterIcon name="check" size={17} />
                  </span>
                )}
              </div>

              <div className="input-hint">
                <span className="hint-dot" />
                شماره باید با 09 شروع شود و دقیقاً 11 رقم باشد.
              </div>
            </div>

            {error && (
              <div role="alert" className="error-message">
                <span className="error-icon">
                  <RegisterIcon name="alert" size={19} />
                </span>

                <p>{error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="submit-button"
            >
              <span>
                {loading ? 'در حال ثبت اطلاعات...' : 'ورود به تکلیف من'}
              </span>

              {loading ? (
                <span className="button-spinner" />
              ) : (
                <span className="button-icon">
                  <RegisterIcon name="arrow" size={19} />
                </span>
              )}
            </button>
          </form>

          <div className="security-note">
            <div className="security-icon">
              <RegisterIcon name="shield" size={20} />
            </div>

            <div>
              <strong>اطلاعاتت محفوظ می‌ماند</strong>
              <p>
                اطلاعات واردشده برای شناسایی اعضای کلاس و دسترسی به حساب
                دانش‌آموزی استفاده می‌شود.
              </p>
            </div>
          </div>
        </section>

        <footer className="register-footer">
          <span className="footer-line" />
          <span>طراحی شده توسط امید اوقانی</span>
          <span className="footer-line" />
        </footer>
      </div>

      <style jsx>{`
        .register-page {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 100vh;
          padding: 35px 18px;
          overflow: hidden;
          isolation: isolate;
          background:
            radial-gradient(ellipse at 50% 0%, rgba(255, 255, 255, 0.95), transparent 55%),
            linear-gradient(145deg, #eaf5f4 0%, #f4f8fa 45%, #e9f2f5 100%);
          color: #173b50;
          font-family: inherit;
        }

        .background-grid {
          position: absolute;
          inset: 0;
          z-index: -1;
          pointer-events: none;
          opacity: 0.23;
          background-image: radial-gradient(rgba(13, 148, 136, 0.25) 0.7px, transparent 0.7px);
          background-size: 23px 23px;
          mask-image: linear-gradient(to bottom, black, transparent 85%);
        }

        .background-decoration {
          position: absolute;
          z-index: -1;
          width: 390px;
          height: 390px;
          border-radius: 50%;
          pointer-events: none;
          filter: blur(95px);
        }

        .decoration-one {
          top: -190px;
          right: -110px;
          background: rgba(13, 148, 136, 0.22);
        }

        .decoration-two {
          bottom: -200px;
          left: -110px;
          background: rgba(23, 119, 145, 0.16);
        }

        .decoration-three {
          top: 40%;
          left: 45%;
          width: 220px;
          height: 220px;
          background: rgba(113, 208, 190, 0.12);
          filter: blur(85px);
        }

        .register-container {
          position: relative;
          z-index: 1;
          width: 100%;
          max-width: 440px;
          margin: auto;
          animation: container-enter 0.65s cubic-bezier(0.2, 0.8, 0.2, 1) both;
        }

        .brand-header {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 13px;
          margin-bottom: 25px;
        }

        .brand-logo {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
          width: 57px;
          height: 57px;
          flex-shrink: 0;
          border: 1px solid rgba(255, 255, 255, 0.9);
          border-radius: 19px;
          background: linear-gradient(145deg, rgba(255, 255, 255, 0.94), rgba(215, 243, 237, 0.72));
          color: #087f76;
          font-size: 18px;
          font-weight: 900;
          letter-spacing: -1px;
          box-shadow:
            0 10px 30px rgba(13, 148, 136, 0.12),
            inset 0 1px 1px rgba(255, 255, 255, 1),
            inset 0 -1px 0 rgba(13, 148, 136, 0.08);
          backdrop-filter: blur(18px) saturate(180%);
          -webkit-backdrop-filter: blur(18px) saturate(180%);
        }

        .logo-dot {
          position: absolute;
          right: 8px;
          bottom: 8px;
          width: 7px;
          height: 7px;
          border: 2px solid #e7f5f2;
          border-radius: 50%;
          background: #0d9488;
          box-shadow: 0 0 10px rgba(13, 148, 136, 0.55);
        }

        .brand-text span {
          display: block;
          color: #7b9098;
          font-size: 11px;
        }

        .brand-text h1 {
          margin: 4px 0 0;
          color: #173b50;
          font-size: 24px;
          font-weight: 900;
          letter-spacing: -0.5px;
        }

        .register-card {
          position: relative;
          overflow: hidden;
          padding: 29px;
          border: 1px solid rgba(255, 255, 255, 0.88);
          border-radius: 28px;
          background:
            linear-gradient(145deg, rgba(255, 255, 255, 0.83), rgba(255, 255, 255, 0.56)),
            rgba(240, 250, 249, 0.48);
          box-shadow:
            0 25px 70px rgba(32, 78, 91, 0.12),
            0 8px 24px rgba(13, 148, 136, 0.06),
            inset 0 1px 1px rgba(255, 255, 255, 1),
            inset 0 -1px 0 rgba(255, 255, 255, 0.55);
          backdrop-filter: blur(30px) saturate(190%);
          -webkit-backdrop-filter: blur(30px) saturate(190%);
        }

        .card-shine {
          position: absolute;
          top: 0;
          left: 10%;
          width: 80%;
          height: 1px;
          background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 1), transparent);
          pointer-events: none;
        }

        .card-heading {
          position: relative;
          margin-bottom: 25px;
        }

        .welcome-badge {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          padding: 7px 11px;
          margin-bottom: 16px;
          border: 1px solid rgba(255, 255, 255, 0.95);
          border-radius: 30px;
          background: linear-gradient(135deg, rgba(230, 250, 245, 0.9), rgba(255, 255, 255, 0.68));
          color: #0d887e;
          font-size: 11px;
          font-weight: 800;
          box-shadow:
            0 4px 14px rgba(13, 148, 136, 0.07),
            inset 0 1px 0 rgba(255, 255, 255, 1);
          backdrop-filter: blur(14px);
          -webkit-backdrop-filter: blur(14px);
        }

        .welcome-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 19px;
          height: 19px;
          border: 1px solid rgba(255, 255, 255, 0.9);
          border-radius: 50%;
          background: rgba(13, 148, 136, 0.12);
        }

        .card-heading h2 {
          margin: 0;
          color: #173b50;
          font-size: 25px;
          line-height: 1.85;
          font-weight: 900;
          letter-spacing: -0.5px;
        }

        .card-heading p {
          margin: 9px 0 0;
          color: #71858d;
          font-size: 12px;
          line-height: 2.1;
        }

        .register-form {
          display: flex;
          flex-direction: column;
          gap: 19px;
        }

        .form-group label {
          display: block;
          margin-bottom: 9px;
          color: #294c5e;
          font-size: 12px;
          font-weight: 800;
        }

        .input-wrapper {
          display: flex;
          align-items: center;
          gap: 11px;
          min-height: 55px;
          padding: 0 14px;
          border: 1px solid rgba(255, 255, 255, 0.95);
          border-radius: 15px;
          background:
            linear-gradient(135deg, rgba(255, 255, 255, 0.82), rgba(239, 249, 248, 0.57));
          box-shadow:
            0 5px 16px rgba(36, 83, 96, 0.045),
            inset 0 1px 0 rgba(255, 255, 255, 0.95),
            inset 0 -1px 0 rgba(13, 148, 136, 0.04);
          transition:
            border-color 0.25s ease,
            background 0.25s ease,
            box-shadow 0.25s ease,
            transform 0.25s ease;
          backdrop-filter: blur(18px) saturate(160%);
          -webkit-backdrop-filter: blur(18px) saturate(160%);
        }

        .input-wrapper:focus-within {
          border-color: rgba(13, 148, 136, 0.48);
          background: rgba(255, 255, 255, 0.94);
          box-shadow:
            0 8px 24px rgba(13, 148, 136, 0.09),
            0 0 0 4px rgba(13, 148, 136, 0.09),
            inset 0 1px 0 #ffffff;
          transform: translateY(-1px);
        }

        .input-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          color: #0d9488;
        }

        .input-wrapper input {
          width: 100%;
          min-width: 0;
          padding: 14px 0;
          border: 0;
          outline: 0;
          background: transparent;
          color: #173b50;
          font-family: inherit;
          font-size: 13px;
          font-weight: 600;
        }

        .input-wrapper input::placeholder {
          color: #a2b0b5;
          font-size: 12px;
          font-weight: 400;
        }

        .input-wrapper input:disabled {
          opacity: 0.6;
        }

        .input-wrapper input:-webkit-autofill,
        .input-wrapper input:-webkit-autofill:hover,
        .input-wrapper input:-webkit-autofill:focus {
          -webkit-text-fill-color: #173b50;
          box-shadow: 0 0 0 1000px #f8fafb inset;
          transition: background-color 9999s ease-in-out 0s;
        }

        .input-valid {
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          color: #0d9488;
          animation: valid-pop 0.25s ease both;
        }

        .input-hint {
          display: flex;
          align-items: center;
          gap: 7px;
          margin-top: 8px;
          color: #82969d;
          font-size: 10px;
          line-height: 1.8;
        }

        .hint-dot {
          width: 5px;
          height: 5px;
          flex-shrink: 0;
          border-radius: 50%;
          background: #0d9488;
          box-shadow: 0 0 7px rgba(13, 148, 136, 0.4);
        }

        .error-message {
          display: flex;
          align-items: flex-start;
          gap: 10px;
          padding: 12px;
          border: 1px solid rgba(239, 173, 157, 0.65);
          border-radius: 14px;
          background: rgba(255, 240, 235, 0.82);
          color: #a95543;
          box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.8);
          backdrop-filter: blur(16px);
          -webkit-backdrop-filter: blur(16px);
          animation: error-enter 0.25s ease both;
        }

        .error-icon {
          display: flex;
          align-items: center;
          flex-shrink: 0;
          margin-top: 2px;
          color: #bd705c;
        }

        .error-message p {
          margin: 0;
          font-size: 11px;
          line-height: 2;
          overflow-wrap: anywhere;
        }

        .submit-button {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          width: 100%;
          min-height: 55px;
          padding: 10px 16px;
          margin-top: 2px;
          overflow: hidden;
          border: 1px solid rgba(255, 255, 255, 0.3);
          border-radius: 15px;
          background: linear-gradient(120deg, #0d9488 0%, #0b827b 55%, #087f76 100%);
          color: #ffffff;
          cursor: pointer;
          font-family: inherit;
          font-size: 13px;
          font-weight: 850;
          box-shadow:
            0 9px 22px rgba(13, 148, 136, 0.24),
            inset 0 1px 0 rgba(255, 255, 255, 0.25),
            inset 0 -1px 0 rgba(0, 70, 65, 0.15);
          transition:
            background 0.2s ease,
            box-shadow 0.2s ease,
            transform 0.2s ease;
        }

        .submit-button::before {
          position: absolute;
          top: 0;
          left: -120%;
          width: 60%;
          height: 100%;
          content: '';
          background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
          transform: skewX(-20deg);
          transition: left 0.6s ease;
        }

        .submit-button:hover:not(:disabled)::before {
          left: 150%;
        }

        .submit-button:hover:not(:disabled) {
          background: linear-gradient(120deg, #0b827b, #08766f);
          box-shadow:
            0 12px 27px rgba(13, 148, 136, 0.29),
            inset 0 1px 0 rgba(255, 255, 255, 0.25);
          transform: translateY(-2px);
        }

        .submit-button:active:not(:disabled) {
          transform: scale(0.99);
        }

        .submit-button:disabled {
          cursor: not-allowed;
          opacity: 0.65;
        }

        .button-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 33px;
          height: 33px;
          border: 1px solid rgba(255, 255, 255, 0.3);
          border-radius: 11px;
          background: rgba(255, 255, 255, 0.17);
          box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.2);
          backdrop-filter: blur(10px);
          -webkit-backdrop-filter: blur(10px);
        }

        .button-spinner {
          width: 21px;
          height: 21px;
          flex-shrink: 0;
          border: 2px solid rgba(255, 255, 255, 0.3);
          border-top-color: #ffffff;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }

        .security-note {
          display: flex;
          align-items: flex-start;
          gap: 11px;
          padding: 14px;
          margin-top: 22px;
          border: 1px solid rgba(255, 255, 255, 0.92);
          border-radius: 16px;
          background: linear-gradient(135deg, rgba(255, 255, 255, 0.69), rgba(232, 246, 244, 0.52));
          box-shadow:
            0 6px 18px rgba(36, 83, 96, 0.045),
            inset 0 1px 0 rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(20px) saturate(170%);
          -webkit-backdrop-filter: blur(20px) saturate(170%);
        }

        .security-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 36px;
          height: 36px;
          flex-shrink: 0;
          border: 1px solid rgba(255, 255, 255, 0.95);
          border-radius: 12px;
          background: linear-gradient(145deg, rgba(225, 246, 241, 0.95), rgba(255, 255, 255, 0.7));
          color: #0d9488;
          box-shadow: 0 4px 12px rgba(13, 148, 136, 0.08);
        }

        .security-note strong {
          display: block;
          margin-bottom: 4px;
          color: #315365;
          font-size: 11px;
          font-weight: 850;
        }

        .security-note p {
          margin: 0;
          color: #82939a;
          font-size: 10px;
          line-height: 2;
        }

        .register-footer {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          padding-top: 25px;
          color: #82969d;
          font-size: 10px;
          font-weight: 650;
        }

        .footer-line {
          width: 19px;
          height: 1px;
          background: rgba(133, 166, 170, 0.55);
        }

        @keyframes spin {
          to {
            transform: rotate(360deg);
          }
        }

        @keyframes container-enter {
          from {
            opacity: 0;
            transform: translateY(15px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes valid-pop {
          from {
            opacity: 0;
            transform: scale(0.7);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }

        @keyframes error-enter {
          from {
            opacity: 0;
            transform: translateY(-5px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @media (max-width: 480px) {
          .register-page {
            padding: 22px 14px;
          }

          .register-container {
            max-width: 430px;
          }

          .brand-header {
            margin-bottom: 20px;
          }

          .brand-logo {
            width: 51px;
            height: 51px;
            border-radius: 17px;
          }

          .brand-text h1 {
            font-size: 22px;
          }

          .register-card {
            padding: 23px 17px;
            border-radius: 24px;
          }

          .card-heading {
            margin-bottom: 22px;
          }

          .card-heading h2 {
            font-size: 23px;
          }

          .register-form {
            gap: 17px;
          }

          .security-note {
            margin-top: 19px;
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
