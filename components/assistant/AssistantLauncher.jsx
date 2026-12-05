'use client'

import { useEffect, useRef, useState } from 'react'
import { useAssistant } from './AssistantProvider'

// Floating Help Desk launcher in the lower-right of the home page: a round
// button carrying the help-desk agent's picture, a red "1" badge, and a greeting
// bubble ("Hey there 👋 / Need help with a property?") that slides in a moment after the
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
      className={`fixed bottom-5 right-4 z-[80] flex flex-col items-end gap-4 transition-all sm:flex-row sm:items-center sm:gap-3 duration-300 sm:bottom-7 sm:right-7 ${
        hidden ? 'pointer-events-none translate-y-3 opacity-0' : 'translate-y-0 opacity-100'
      }`}
    >
      {/* greeting bubble: above the button on phones (so it never runs off the
          screen edge), beside it from tablet up */}
      {greet && !seen && (
        <button
          type="button"
          onClick={launch}
          className="mwc-greet relative whitespace-nowrap rounded-2xl rounded-br-md bg-white px-3.5 py-2 text-left text-[12.5px] font-medium leading-snug text-navy-900 shadow-[0_10px_30px_-10px_rgba(8,26,51,0.45)] ring-1 ring-slate-200 [--gx:0px] [--gy:8px] [--go:bottom_right] sm:rounded-br-2xl sm:text-[13px] sm:[--gx:12px] sm:[--gy:0px] sm:[--go:right_center]"
        >
          <span className="block font-bold">
            Hey there! <span aria-hidden="true">👋</span>
          </span>
          <span className="block text-slate-600">Need help with a property?</span>
          {/* little tail pointing at the button (down on phones, right from tablet up) */}
          <span aria-hidden="true" className="absolute -bottom-1.5 right-[26px] h-3 w-3 rotate-45 bg-white ring-1 ring-slate-200 [clip-path:polygon(100%_0,100%_100%,0_100%)] sm:-right-1.5 sm:bottom-auto sm:top-1/2 sm:-translate-y-1/2" />
        </button>
      )}

      {/* the button */}
      <button
        type="button"
        onClick={launch}
        aria-label="Chat with us — open the Help Desk"
        className="group relative grid h-16 w-16 shrink-0 place-items-center rounded-full bg-white shadow-[0_14px_34px_-8px_rgba(31,95,191,0.6)] transition hover:scale-105 sm:h-[72px] sm:w-[72px]"
      >
        {/* faint halo around the photo, in the site's blue */}
        <span aria-hidden="true" className="absolute -inset-2.5 rounded-full border border-brand/15 bg-brand/[0.05]" />

        {/* soft pulse so the eye finds it */}
        {!seen && <span aria-hidden="true" className="mwc-launcher-pulse absolute inset-0 rounded-full bg-brand/25" />}

        {/* the help-desk agent */}
        <img
          src="/helpdesk-agent-full.webp"
          alt=""
          aria-hidden="true"
          className="relative h-full w-full rounded-full bg-white object-cover ring-[3px] ring-white"
        />

        {/* online dot */}
        <span aria-hidden="true" className="absolute bottom-1 right-1 h-4 w-4 rounded-full bg-[#5ddb9b] ring-[3px] ring-white" />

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
