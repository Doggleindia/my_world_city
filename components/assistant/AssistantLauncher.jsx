'use client'

import { useEffect, useRef, useState } from 'react'
import { useAssistant } from './AssistantProvider'

// Floating Help Desk launcher in the lower-right of the home page: a round
// button carrying the help-desk agent's picture, a red "1" badge, and a greeting
// bubble ("Hello 👋 can connect for solution") that slides in a moment after the
// page loads. Both open the chat as a floating panel right where the visitor
// is, on every page; once opened, the badge and greeting stay away for the
// rest of the visit.
//
// Five seconds after the site loads (or is reloaded) the chat also opens by
// itself. The launcher lives in the root layout, so moving between pages inside
// the site doesn't restart the timer — it pops up once per load, not per page.
const AUTO_OPEN_MS = 5000

export default function AssistantLauncher() {
  const { open, openAssistant } = useAssistant()
  const [greet, setGreet] = useState(false)
  const [seen, setSeen] = useState(false)
  // read inside the auto-open timer without restarting it on every open/close
  const openRef = useRef(open)
  openRef.current = open

  useEffect(() => {
    const t = setTimeout(() => setGreet(true), 1400)
    return () => clearTimeout(t)
  }, [])

  // auto-open once per load, unless the chat is already open by then
  useEffect(() => {
    const t = setTimeout(() => {
      if (openRef.current) return
      setSeen(true)
      setGreet(false)
      openAssistant('floating')
    }, AUTO_OPEN_MS)
    return () => clearTimeout(t)
  }, [openAssistant])

  const launch = () => {
    setSeen(true)
    setGreet(false)
    openAssistant('floating')
  }

  const hidden = open

  return (
    <div
      className={`fixed bottom-5 right-4 z-[80] flex items-center gap-3 transition-all duration-300 sm:bottom-7 sm:right-7 ${
        hidden ? 'pointer-events-none translate-y-3 opacity-0' : 'translate-y-0 opacity-100'
      }`}
    >
      {/* greeting bubble */}
      {greet && !seen && (
        <button
          type="button"
          onClick={launch}
          className="mwc-greet relative max-w-[200px] rounded-2xl bg-white px-3.5 py-2 text-left text-[12.5px] font-medium leading-snug text-navy-900 shadow-[0_10px_30px_-10px_rgba(8,26,51,0.45)] ring-1 ring-slate-200 sm:max-w-none sm:text-[13px]"
        >
          Hello <span aria-hidden="true">👋</span> can connect for solution
          {/* little tail pointing at the button */}
          <span aria-hidden="true" className="absolute -right-1.5 top-1/2 h-3 w-3 -translate-y-1/2 rotate-45 bg-white ring-1 ring-slate-200 [clip-path:polygon(100%_0,100%_100%,0_100%)]" />
        </button>
      )}

      {/* the button */}
      <button
        type="button"
        onClick={launch}
        aria-label="Chat with us — open the Help Desk"
        className="group relative grid h-[60px] w-[60px] shrink-0 place-items-center rounded-full bg-white shadow-[0_12px_30px_-8px_rgba(8,26,51,0.55)] ring-1 ring-slate-200 transition hover:scale-105 sm:h-16 sm:w-16"
      >
        {/* soft pulse so the eye finds it */}
        {!seen && <span aria-hidden="true" className="mwc-launcher-pulse absolute inset-0 rounded-full bg-brand/25" />}

        {/* the help-desk agent */}
        <img
          src="/helpdesk-namaste.webp"
          alt=""
          aria-hidden="true"
          className="relative h-full w-full rounded-full object-cover ring-2 ring-white"
        />

        {/* online dot */}
        <span aria-hidden="true" className="absolute bottom-0.5 right-0.5 h-3.5 w-3.5 rounded-full bg-emerald-400 ring-2 ring-white" />

        {/* unread badge */}
        {!seen && (
          <span className="absolute -right-0.5 -top-0.5 grid h-6 w-6 place-items-center rounded-full bg-[#e3342f] text-[12px] font-bold text-white ring-2 ring-white">
            1
          </span>
        )}
      </button>
    </div>
  )
}
