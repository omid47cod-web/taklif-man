
'use client'

import { FormEvent, useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase'

type Student = {
  fullName: string
  phone: string
}

type Message = {
  id: string
  student_name: string
  student_phone: string
  message: string
  created_at: string
  author_name?: string | null
  body?: string | null
  author_student_id?: string | null
}

function ChatIcon({
  name,
  size = 22,
}: {
  name: 'back' | 'chat' | 'send' | 'info' | 'refresh' | 'delete'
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
    case 'back':
      return <svg {...common}><path d="m15 5-7 7 7 7" /></svg>
    case 'chat':
      return (
        <svg {...common}>
          <path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z" />
          <path d="M8 12h8M8 8.5h5" />
        </svg>
      )
    case 'send':
      return (
        <svg {...common}>
          <path d="m21 3-7.2 18-3.9-7.9L2 9.2 21 3Z" />
          <path d="M21 3 9.9 13.1" />
        </svg>
      )
    case 'info':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 11v5M12 8h.01" />
        </svg>
      )
    case 'refresh':
      return (
        <svg {...common}>
          <path d="M20 7v5h-5M4 17v-5h5" />
          <path d="M5.6 9a7 7 0 0 1 11.6-2L20 12M4 12l2.8 5a7 7 0 0 0 11.6-2" />
        </svg>
      )
    case 'delete':
      return (
        <svg {...common}>
          <path d="M4 7h16M10 11v6m4-6v6M5.5 7l1 13h11l1-13M9 7V4h6v3" />
        </svg>
      )
  }
}

function formatMessageDate(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''

  return date.toLocaleDateString('fa-IR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  })
}

function formatMessageTime(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''

  return date.toLocaleTimeString('fa-IR', {
    hour: '2-digit',
    minute: '2-digit',
  })
}

export default function GroupChatPage() {
  const router = useRouter()
  const supabase = useMemo(() => createClient(), [])

  const [student, setStudent] = useState<Student | null>(null)
  const [studentId, setStudentId] = useState<string | null>(null)
  const [isManagement, setIsManagement] = useState(false)
  const [messages, setMessages] = useState<Message[]>([])
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    const savedStudent = localStorage.getItem('taklif-man-student')

    if (!savedStudent) {
      router.replace('/register')
      return
    }

    try {
      const parsed = JSON.parse(savedStudent)

      if (
        !parsed?.fullName ||
        typeof parsed.fullName !== 'string' ||
        typeof parsed.phone !== 'string' ||
        !/^09\d{9}$/.test(parsed.phone)
      ) {
        localStorage.removeItem('taklif-man-student')
        router.replace('/register')
        return
      }

      setStudent({
        fullName: parsed.fullName,
        phone: parsed.phone,
      })
    } catch {
      localStorage.removeItem('taklif-man-student')
      router.replace('/register')
    }
  }, [router])

  useEffect(() => {
    if (!student) return

    let active = true

    async function identifyUser() {
      const { data: studentRecord, error: studentError } = await supabase
        .from('students')
        .select('id')
        .eq('phone', student!.phone)
        .maybeSingle()

      if (!active) return

      if (studentError) {
        console.error('Student lookup failed:', studentError)
        setError('بررسی اطلاعات دانش‌آموز ناموفق بود.')
      } else {
        setStudentId(studentRecord?.id ?? null)
      }

      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!active || !user) {
        if (active) setIsManagement(false)
        return
      }

      const { data: adminRecord, error: adminError } = await supabase
        .from('admin_users')
        .select('id, role')
        .eq('id', user.id)
        .eq('role', 'manager')
        .maybeSingle()

      if (!active) return

      if (adminError) {
        console.error('Admin verification failed:', adminError)
        setIsManagement(false)
      } else {
        setIsManagement(!!adminRecord)
      }
    }

    void identifyUser()

    return () => {
      active = false
    }
  }, [student, supabase])

  useEffect(() => {
    if (!student) return

    let active = true

    async function markMessagesRead() {
      try {
        const response = await fetch('/api/group-chat/read', {
          method: 'POST',
          cache: 'no-store',
        })

        if (!active) return

        if (!response.ok) {
          console.error(
            'GROUP CHAT MARK READ ERROR:',
            await response.text(),
          )
        }
      } catch (error) {
        console.error('GROUP CHAT MARK READ ERROR:', error)
      }
    }

    void markMessagesRead()

    return () => {
      active = false
    }
  }, [student])

  useEffect(() => {
    if (!student) return

    let active = true

    async function loadMessages() {
      setLoading(true)
      setError('')

      try {
        const { data, error: loadError } = await supabase
          .from('group_messages')
          .select(
            'id, student_name, student_phone, message, created_at, author_name, body, author_student_id',
          )
          .order('created_at', { ascending: true })

        if (!active) return

        if (loadError) {
          console.error('GROUP CHAT LOAD ERROR:', loadError)
          setError('دریافت پیام‌ها انجام نشد. اتصال و دسترسی را بررسی کنید.')
        } else {
          setMessages((data as Message[]) || [])
        }
      } catch (cause) {
        console.error('GROUP CHAT LOAD ERROR:', cause)
        if (active) setError('ارتباط با سرور برقرار نشد. دوباره تلاش کنید.')
      } finally {
        if (active) setLoading(false)
      }
    }

    void loadMessages()

    const channel = supabase
      .channel('group-chat-messages')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'group_messages',
        },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            const incoming = payload.new as Message
            if (!incoming?.id) return

            setMessages((current) => {
              if (current.some((item) => item.id === incoming.id)) {
                return current
              }

              return [...current, incoming].sort(
                (a, b) =>
                  new Date(a.created_at).getTime() -
                  new Date(b.created_at).getTime(),
              )
            })
          }

          if (payload.eventType === 'DELETE') {
            const deleted = payload.old as Partial<Message>

            if (deleted.id) {
              setMessages((current) =>
                current.filter((item) => item.id !== deleted.id),
              )
            }
          }
        },
      )
      .subscribe((status) => {
        console.log('GROUP CHAT REALTIME:', status)
      })

    return () => {
      active = false
      void supabase.removeChannel(channel)
    }
  }, [student, supabase, reloadKey])

  async function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!student || sending) return

    const messageText = text.trim()
    if (!messageText) return

    if (messageText.length > 2000) {
      setError('پیام نمی‌تواند بیشتر از ۲۰۰۰ نویسه باشد.')
      return
    }

    setSending(true)
    setError('')

    try {
      let authorId = studentId

      if (!authorId) {
        const { data: studentRecord, error: studentError } = await supabase
          .from('students')
          .select('id')
          .eq('phone', student.phone)
          .single()

        if (studentError || !studentRecord) {
          console.error('GROUP CHAT STUDENT LOOKUP ERROR:', studentError)
          setError('اطلاعات دانش‌آموز پیدا نشد. دوباره ثبت‌نام را بررسی کنید.')
          return
        }

        authorId = studentRecord.id
        setStudentId(authorId)
      }

      const { data, error: insertError } = await supabase
        .from('group_messages')
        .insert({
          author_student_id: authorId,
          author_name: student.fullName,
          body: messageText,
          student_name: student.fullName,
          student_phone: student.phone,
          message: messageText,
        })
        .select(
          'id, student_name, student_phone, message, created_at, author_name, body, author_student_id',
        )
        .single()

      if (insertError) {
        console.error('GROUP CHAT SEND ERROR:', insertError)
        setError('ارسال پیام انجام نشد. لطفاً دوباره تلاش کنید.')
        return
      }

      if (data) {
        setText('')
        setMessages((current) => {
          if (current.some((item) => item.id === data.id)) return current

          return [...current, data as Message].sort(
            (a, b) =>
              new Date(a.created_at).getTime() -
              new Date(b.created_at).getTime(),
          )
        })
      }
    } catch (cause) {
      console.error('GROUP CHAT SEND ERROR:', cause)
      setError('ارتباط با سرور برقرار نشد. دوباره تلاش کنید.')
    } finally {
      setSending(false)
    }
  }

  async function deleteMessage(message: Message) {
    const isMine =
      !!studentId && message.author_student_id === studentId

    if (!isManagement && !isMine) {
      setError('فقط فرستنده پیام یا مدیریت می‌تواند آن را حذف کند.')
      return
    }

    const confirmed = window.confirm(
      isManagement && !isMine
        ? `پیام ${getMessageName(message)} حذف شود؟`
        : 'پیام خودت حذف شود؟',
    )

    if (!confirmed) return

    setDeletingId(message.id)
    setError('')

    let query = supabase
      .from('group_messages')
      .delete()
      .eq('id', message.id)

    if (!isManagement) {
      if (!studentId) {
        setError('شناسه دانش‌آموز مشخص نیست؛ صفحه را دوباره بارگذاری کن.')
        setDeletingId(null)
        return
      }

      query = query.eq('author_student_id', studentId)
    }

    const { error: deleteError } = await query

    if (deleteError) {
      console.error(
        'GROUP CHAT DELETE ERROR:',
        JSON.stringify(deleteError, Object.getOwnPropertyNames(deleteError), 2),
      )

      setError(`حذف پیام انجام نشد: ${deleteError.message}`)
      setDeletingId(null)
      return
    }

    setMessages((current) =>
      current.filter((item) => item.id !== message.id),
    )
    setDeletingId(null)
  }

  function getMessageText(message: Message) {
    return message.message || message.body || ''
  }

  function getMessageName(message: Message) {
    return message.student_name || message.author_name || 'دانش‌آموز'
  }

  if (!student) {
    return (
      <main
        dir="rtl"
        className="flex min-h-screen items-center justify-center overflow-hidden bg-[#edf5f5] text-[#173b50]"
      >
        <div className="glass-panel relative flex items-center gap-3 rounded-2xl px-6 py-4">
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-teal-600/20 border-t-teal-600" />
          <span className="text-sm font-medium text-slate-500">
            در حال آماده‌سازی...
          </span>
        </div>
      </main>
    )
  }

  return (
    <main
      dir="rtl"
      className="chat-background relative min-h-screen overflow-hidden text-[#173b50] selection:bg-teal-100 selection:text-teal-900"
    >
      {/* Glass background */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="orb orb-one absolute -right-40 -top-40 h-[520px] w-[520px] rounded-full bg-teal-300/30 blur-[110px]" />
        <div className="orb orb-two absolute -bottom-48 -left-40 h-[560px] w-[560px] rounded-full bg-cyan-300/25 blur-[120px]" />
        <div className="orb orb-three absolute left-[35%] top-[30%] h-[360px] w-[360px] rounded-full bg-emerald-200/25 blur-[110px]" />
        <div className="absolute inset-0 opacity-[0.22] [background-image:radial-gradient(#94a3b8_0.7px,transparent_0.7px)] [background-size:24px_24px]" />
      </div>

      <div className="relative mx-auto flex min-h-screen w-full max-w-5xl flex-col px-0 sm:px-5 sm:py-6 lg:px-8">

        {/* Header */}
        <header className="glass-panel glass-header sticky top-0 z-30 mx-0 px-4 py-4 sm:rounded-[30px] sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => router.back()}
              className="glass-button flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-slate-500 transition hover:-translate-y-0.5 hover:text-teal-700 active:scale-95"
              aria-label="بازگشت"
            >
              <ChatIcon name="back" size={21} />
            </button>

            <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-[19px] border border-white/70 bg-gradient-to-br from-teal-500 to-emerald-600 text-white shadow-[0_8px_25px_rgba(13,148,136,0.28)]">
              <ChatIcon name="chat" size={24} />
              <span className="absolute -bottom-1 -left-1 h-3.5 w-3.5 rounded-full border-[3px] border-white bg-emerald-400" />
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-base font-black tracking-tight text-[#173b50] sm:text-lg">
                  چت گروهی کلاس
                </h1>

                {isManagement && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-teal-200/70 bg-teal-50/70 px-2.5 py-1 text-[10px] font-extrabold text-teal-700 backdrop-blur-md">
                    <span className="h-1.5 w-1.5 rounded-full bg-teal-500" />
                    مدیریت
                  </span>
                )}
              </div>

              <p className="mt-1 text-[11px] font-medium text-slate-400 sm:text-xs">
                فضای گفت‌وگوی اعضای کلاس
              </p>
            </div>

            <div className="hidden items-center gap-2 rounded-full border border-emerald-200/60 bg-emerald-50/60 px-3 py-2 shadow-sm backdrop-blur-xl sm:flex">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.7)]" />
              <span className="text-[11px] font-bold text-emerald-700">
                فضای گروهی
              </span>
            </div>
          </div>
        </header>

        {/* Chat area */}
        <section
          aria-label="پیام‌های گروه"
          className="glass-panel chat-glass relative my-3 flex-1 rounded-none border-x-0 px-4 py-6 sm:my-5 sm:rounded-[32px] sm:border-x sm:px-7 sm:py-8"
        >
          {!loading && messages.length > 0 && (
            <div className="glass-subpanel mb-7 flex items-center justify-between gap-3 rounded-[22px] px-4 py-3">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-[14px] border border-white/80 bg-white/65 text-teal-600 shadow-sm">
                  <ChatIcon name="chat" size={17} />
                </span>
                <div>
                  <p className="text-xs font-extrabold text-slate-700">
                    گفت‌وگوی کلاس
                  </p>
                  <p className="mt-0.5 text-[10px] text-slate-400">
                    پیام‌ها به‌صورت زنده نمایش داده می‌شوند
                  </p>
                </div>
              </div>

              <span className="rounded-full border border-white/80 bg-white/60 px-3 py-1.5 text-[10px] font-bold tabular-nums text-slate-500 shadow-sm">
                {messages.length.toLocaleString('fa-IR')} پیام
              </span>
            </div>
          )}

          {loading ? (
            <div className="flex min-h-[50vh] items-center justify-center">
              <div className="glass-subpanel flex flex-col items-center gap-4 rounded-[30px] px-10 py-9">
                <div className="relative flex h-16 w-16 items-center justify-center rounded-[22px] border border-white/90 bg-white/60 shadow-lg shadow-teal-900/5 backdrop-blur-xl">
                  <span className="absolute inset-1 animate-ping rounded-[18px] border border-teal-300/40" />
                  <span className="h-7 w-7 animate-spin rounded-full border-[3px] border-teal-100 border-t-teal-600" />
                </div>
                <div className="text-center">
                  <p className="text-sm font-extrabold text-slate-600">
                    در حال دریافت پیام‌ها
                  </p>
                  <p className="mt-1.5 text-xs text-slate-400">
                    لطفاً چند لحظه صبر کن...
                  </p>
                </div>
              </div>
            </div>
          ) : messages.length === 0 ? (
            <div className="flex min-h-[50vh] items-center justify-center">
              <div className="glass-card w-full max-w-sm rounded-[32px] p-8 text-center sm:p-10">
                <div className="relative mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-[28px] border border-white/90 bg-gradient-to-br from-white/80 to-teal-50/60 text-teal-600 shadow-[inset_0_2px_8px_rgba(255,255,255,0.9),0_12px_35px_rgba(13,148,136,0.1)] backdrop-blur-xl">
                  <ChatIcon name="chat" size={34} />
                  <span className="absolute -right-1 -top-1 h-5 w-5 rounded-full border-4 border-white bg-emerald-400" />
                </div>

                <span className="inline-flex rounded-full border border-teal-100/80 bg-teal-50/70 px-3 py-1.5 text-[10px] font-extrabold text-teal-700">
                  شروع یک گفت‌وگوی تازه
                </span>

                <h2 className="mt-4 text-lg font-black text-[#173b50]">
                  هنوز پیامی وجود ندارد
                </h2>

                <p className="mt-3 text-sm leading-8 text-slate-400">
                  اینجا فضای گفت‌وگوی اعضای کلاس است.
                  <br />
                  با ارسال اولین پیام، گفت‌وگو را شروع کن.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              {messages.map((message, index) => {
                const isMine =
                  !!studentId && message.author_student_id === studentId
                const canDelete = isManagement || isMine

                return (
                  <div
                    key={message.id}
                    className={`flex animate-[chatIn_0.3s_ease-out_both] ${
                      isMine ? 'justify-start' : 'justify-end'
                    }`}
                    style={{
                      animationDelay: `${Math.min(index % 8, 7) * 25}ms`,
                    }}
                  >
                    <article
                      className={`message-glass group relative max-w-[90%] rounded-[25px] px-4 py-3.5 transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_45px_rgba(23,59,80,0.10)] sm:max-w-[78%] sm:px-5 ${
                        isMine
                          ? 'message-mine rounded-br-md'
                          : 'message-other rounded-bl-md'
                      }`}
                    >
                      <div className="mb-3 flex items-center gap-2.5">
                        <span
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[14px] text-xs font-black ${
                            isMine
                              ? 'border border-white/30 bg-gradient-to-br from-teal-600 to-emerald-600 text-white shadow-[0_5px_15px_rgba(13,148,136,0.2)]'
                              : 'border border-white/90 bg-white/65 text-teal-700 shadow-sm backdrop-blur-xl'
                          }`}
                        >
                          {isMine
                            ? 'من'
                            : getMessageName(message).trim().charAt(0) || '؟'}
                        </span>

                        <div className="min-w-0">
                          <p
                            className={`truncate text-xs font-extrabold ${
                              isMine ? 'text-teal-800' : 'text-slate-700'
                            }`}
                          >
                            {isMine ? 'پیام شما' : getMessageName(message)}
                          </p>
                          <p className="mt-0.5 text-[9px] font-medium text-slate-400">
                            {isMine ? 'ارسال‌شده توسط شما' : 'عضو کلاس'}
                          </p>
                        </div>

                        {isManagement && !isMine && (
                          <span className="mr-auto rounded-full border border-amber-200/70 bg-amber-50/60 px-2 py-1 text-[9px] font-bold text-amber-700 backdrop-blur-md">
                            مدیریت
                          </span>
                        )}
                      </div>

                      <p className="whitespace-pre-wrap break-words text-[13px] leading-8 text-slate-700 sm:text-sm">
                        {getMessageText(message)}
                      </p>

                      <div className="mt-3 flex items-center justify-between gap-4 border-t border-white/60 pt-2.5">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px] font-medium tabular-nums text-slate-400">
                          <span>{formatMessageDate(message.created_at)}</span>
                          <span className="h-1 w-1 rounded-full bg-slate-300" />
                          <span>{formatMessageTime(message.created_at)}</span>
                        </div>

                        {canDelete && (
                          <button
                            type="button"
                            onClick={() => void deleteMessage(message)}
                            disabled={deletingId === message.id}
                            title="حذف پیام"
                            aria-label="حذف پیام"
                            className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-[10px] font-semibold text-rose-400 opacity-80 transition hover:bg-rose-50/80 hover:text-rose-600 disabled:opacity-40 sm:opacity-0 sm:group-hover:opacity-100"
                          >
                            <ChatIcon name="delete" size={13} />
                            {deletingId === message.id
                              ? 'در حال حذف'
                              : 'حذف پیام'}
                          </button>
                        )}
                      </div>
                    </article>
                  </div>
                )
              })}
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="mt-6 flex items-start gap-3 rounded-[22px] border border-rose-200/70 bg-rose-50/70 p-4 text-sm leading-7 text-rose-700 shadow-[0_10px_30px_rgba(225,29,72,0.06)] backdrop-blur-2xl"
            >
              <span className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-white/80 bg-white/70 text-rose-500 shadow-sm">
                <ChatIcon name="info" size={17} />
              </span>

              <div className="min-w-0 flex-1 pt-0.5">{error}</div>

              {!loading && (
                <button
                  type="button"
                  onClick={() => setReloadKey((value) => value + 1)}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/80 bg-white/70 text-rose-600 shadow-sm transition hover:bg-rose-100 active:scale-95"
                  aria-label="تلاش دوباره"
                  title="تلاش دوباره"
                >
                  <ChatIcon name="refresh" size={17} />
                </button>
              )}
            </div>
          )}
        </section>

        {/* Composer */}
        <footer className="glass-panel glass-footer sticky bottom-0 z-30 mx-0 border-x-0 border-b-0 px-4 pb-4 pt-4 sm:relative sm:bottom-auto sm:mb-1 sm:rounded-[29px] sm:border">
          <form onSubmit={sendMessage}>
            <div className="composer-glass flex items-end gap-2 rounded-[23px] p-2 transition-all duration-300 focus-within:border-teal-300/80 focus-within:bg-white/70 focus-within:shadow-[0_0_0_4px_rgba(13,148,136,0.07),0_12px_35px_rgba(13,148,136,0.08)]">
              <div className="mb-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-[15px] border border-white/80 bg-white/60 text-teal-600 shadow-sm backdrop-blur-xl">
                <ChatIcon name="chat" size={19} />
              </div>

              <textarea
                value={text}
                onChange={(event) => setText(event.target.value)}
                placeholder="پیامت را برای اعضای کلاس بنویس..."
                rows={1}
                maxLength={2000}
                disabled={sending}
                aria-label="متن پیام"
                className="max-h-36 min-h-11 min-w-0 flex-1 resize-y bg-transparent px-2 py-3 text-sm leading-7 text-[#173b50] outline-none placeholder:text-slate-400 disabled:opacity-50"
              />

              <button
                type="submit"
                disabled={sending || !text.trim()}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[16px] border border-white/20 bg-gradient-to-br from-teal-600 to-emerald-600 text-white shadow-[0_8px_22px_rgba(13,148,136,0.25)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(13,148,136,0.32)] active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none"
                aria-label="ارسال پیام"
              >
                {sending ? (
                  <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                ) : (
                  <ChatIcon name="send" size={19} />
                )}
              </button>
            </div>

            <div className="mt-3 flex items-center justify-between gap-3 px-1">
              <p className="text-[10px] leading-5 text-slate-400">
                پیام‌ها برای اعضای کلاس قابل مشاهده‌اند.
              </p>

              <span
                className={`shrink-0 rounded-full border border-white/60 px-2.5 py-1 text-[10px] font-bold tabular-nums backdrop-blur-xl ${
                  text.length > 1800
                    ? 'bg-amber-50/80 text-amber-600'
                    : 'bg-white/50 text-slate-400'
                }`}
              >
                {text.length.toLocaleString('fa-IR')}/۲۰۰۰
              </span>
            </div>
          </form>
        </footer>
      </div>

      <style jsx global>{`
        .chat-background {
          background:
            radial-gradient(ellipse at 12% 5%, rgba(153, 246, 228, 0.30), transparent 35%),
            radial-gradient(ellipse at 90% 80%, rgba(165, 243, 252, 0.32), transparent 38%),
            linear-gradient(135deg, #f0fdfa 0%, #f4f8fb 45%, #eff6ff 100%);
        }

        .glass-panel {
          background: rgba(255, 255, 255, 0.48);
          border: 1px solid rgba(255, 255, 255, 0.78);
          box-shadow:
            0 12px 40px rgba(23, 59, 80, 0.055),
            inset 0 1px 0 rgba(255, 255, 255, 0.9);
          backdrop-filter: blur(28px) saturate(155%);
          -webkit-backdrop-filter: blur(28px) saturate(155%);
        }

        .glass-header {
          background: rgba(255, 255, 255, 0.64);
          box-shadow:
            0 12px 40px rgba(23, 59, 80, 0.065),
            inset 0 1px 0 rgba(255, 255, 255, 0.95);
        }

        .chat-glass {
          background: rgba(255, 255, 255, 0.34);
          box-shadow:
            0 20px 60px rgba(23, 59, 80, 0.045),
            inset 0 1px 0 rgba(255, 255, 255, 0.85);
        }

        .glass-subpanel {
          background: rgba(255, 255, 255, 0.42);
          border: 1px solid rgba(255, 255, 255, 0.82);
          box-shadow:
            0 8px 25px rgba(23, 59, 80, 0.035),
            inset 0 1px 0 rgba(255, 255, 255, 0.9);
          backdrop-filter: blur(22px) saturate(150%);
          -webkit-backdrop-filter: blur(22px) saturate(150%);
        }

        .glass-card {
          background: rgba(255, 255, 255, 0.58);
          border: 1px solid rgba(255, 255, 255, 0.9);
          box-shadow:
            0 22px 65px rgba(23, 59, 80, 0.075),
            inset 0 1px 0 rgba(255, 255, 255, 0.95),
            inset 0 -1px 0 rgba(255, 255, 255, 0.4);
          backdrop-filter: blur(30px) saturate(160%);
          -webkit-backdrop-filter: blur(30px) saturate(160%);
        }

        .glass-button {
          background: rgba(255, 255, 255, 0.58);
          border: 1px solid rgba(255, 255, 255, 0.88);
          box-shadow:
            0 5px 16px rgba(23, 59, 80, 0.055),
            inset 0 1px 0 rgba(255, 255, 255, 0.9);
          backdrop-filter: blur(18px);
          -webkit-backdrop-filter: blur(18px);
        }

        .message-glass {
          box-shadow:
            0 9px 28px rgba(23, 59, 80, 0.055),
            inset 0 1px 0 rgba(255, 255, 255, 0.92);
          backdrop-filter: blur(25px) saturate(160%);
          -webkit-backdrop-filter: blur(25px) saturate(160%);
        }

        .message-mine {
          background:
            linear-gradient(145deg, rgba(204, 251, 241, 0.76), rgba(236, 253, 250, 0.60));
          border: 1px solid rgba(94, 234, 212, 0.42);
          box-shadow:
            0 10px 30px rgba(13, 148, 136, 0.075),
            inset 0 1px 0 rgba(255, 255, 255, 0.92);
        }

        .message-other {
          background:
            linear-gradient(145deg, rgba(255, 255, 255, 0.82), rgba(240, 249, 255, 0.55));
          border: 1px solid rgba(255, 255, 255, 0.94);
        }

        .composer-glass {
          background: rgba(255, 255, 255, 0.52);
          border: 1px solid rgba(255, 255, 255, 0.92);
          box-shadow:
            0 8px 28px rgba(23, 59, 80, 0.045),
            inset 0 1px 0 rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(25px) saturate(160%);
          -webkit-backdrop-filter: blur(25px) saturate(160%);
        }

        .glass-footer {
          background: rgba(255, 255, 255, 0.66);
        }

        @keyframes chatIn {
          from {
            opacity: 0;
            transform: translateY(9px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes orbFloat {
          0%, 100% {
            transform: translate3d(0, 0, 0);
          }
          50% {
            transform: translate3d(0, -13px, 0);
          }
        }

        .orb-one {
          animation: orbFloat 12s ease-in-out infinite;
        }

        .orb-two {
          animation: orbFloat 15s ease-in-out infinite reverse;
        }

        .orb-three {
          animation: orbFloat 18s ease-in-out infinite;
        }

        @media (prefers-reduced-motion: reduce) {
          *,
          *::before,
          *::after {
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
