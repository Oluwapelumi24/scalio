'use client'

import { useState, useTransition } from 'react'
import { setBusinessHours } from '@/app/actions/schedule'

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

interface HoursEntry {
  dayOfWeek: number
  opensAtMinutes: number
  closesAtMinutes: number
}

function minutesToTime(m: number): string {
  const h = Math.floor(m / 60).toString().padStart(2, '0')
  const min = (m % 60).toString().padStart(2, '0')
  return `${h}:${min}`
}

function timeToMinutes(t: string): number {
  const [h, m] = t.split(':').map(Number)
  return h * 60 + (m ?? 0)
}

interface DayState {
  enabled: boolean
  opens: string
  closes: string
}

function buildInitial(entries: HoursEntry[]): DayState[] {
  const map = new Map(entries.map((e) => [e.dayOfWeek, e]))
  return DAYS.map((_, i) => {
    const e = map.get(i)
    return e
      ? { enabled: true, opens: minutesToTime(e.opensAtMinutes), closes: minutesToTime(e.closesAtMinutes) }
      : { enabled: false, opens: '09:00', closes: '17:00' }
  })
}

export function ScheduleHoursForm({ initialHours }: { initialHours: HoursEntry[] }) {
  const [days, setDays] = useState<DayState[]>(() => buildInitial(initialHours))
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const update = (i: number, patch: Partial<DayState>) =>
    setDays((prev) => prev.map((d, idx) => (idx === i ? { ...d, ...patch } : d)))

  const applyWeekdays = () => {
    setDays((prev) =>
      prev.map((d, i) =>
        i >= 1 && i <= 5 ? { enabled: true, opens: '09:00', closes: '17:00' } : { ...d, enabled: false },
      ),
    )
  }

  const applyEveryday = () => {
    setDays((prev) => prev.map((d) => ({ ...d, enabled: true, opens: d.opens || '09:00', closes: d.closes || '17:00' })))
  }

  const handleSave = () => {
    setError(null)
    setSuccess(false)
    const payload = days
      .map((d, i) => ({ ...d, dayOfWeek: i }))
      .filter((d) => d.enabled)
      .map((d) => ({
        dayOfWeek: d.dayOfWeek,
        opensAtMinutes: timeToMinutes(d.opens),
        closesAtMinutes: timeToMinutes(d.closes),
      }))

    startTransition(async () => {
      const result = await setBusinessHours(payload)
      if (result?.error) setError(result.error)
      else setSuccess(true)
    })
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={applyWeekdays}
          className="rounded-full bg-[#f7f8fa] px-3 py-1.5 text-xs font-semibold text-[#4a4e57] ring-1 ring-[#e8eaee] transition-colors hover:bg-white hover:text-[#0a0a0a]"
        >
          Weekdays 9–5
        </button>
        <button
          type="button"
          onClick={applyEveryday}
          className="rounded-full bg-[#f7f8fa] px-3 py-1.5 text-xs font-semibold text-[#4a4e57] ring-1 ring-[#e8eaee] transition-colors hover:bg-white hover:text-[#0a0a0a]"
        >
          Open every day
        </button>
      </div>

      <ul className="space-y-2">
        {DAYS.map((dayName, i) => {
          const open = days[i].enabled
          return (
            <li
              key={dayName}
              className={`rounded-2xl px-3.5 py-3 transition-colors ${
                open ? 'bg-[#f7f8fa]' : 'bg-white ring-1 ring-[#eef0f3]'
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <label className="flex min-w-0 items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={open}
                    onChange={(e) => update(i, { enabled: e.target.checked })}
                    className="h-4 w-4 rounded border-gray-300 text-[#1e3a8a] focus:ring-[#1e3a8a]"
                  />
                  <span className={`text-sm font-medium ${open ? 'text-[#0a0a0a]' : 'text-[#7d818b]'}`}>
                    {dayName}
                  </span>
                </label>
                {!open ? (
                  <span className="rounded-full bg-[#f0f2f5] px-2.5 py-1 text-xs font-medium text-[#7d818b]">
                    Closed
                  </span>
                ) : null}
              </div>

              {open ? (
                <div className="mt-3 flex items-center gap-2 pl-7">
                  <input
                    type="time"
                    value={days[i].opens}
                    onChange={(e) => update(i, { opens: e.target.value })}
                    aria-label={`${dayName} opens`}
                    className="min-w-0 flex-1 rounded-xl border border-[#e2e5eb] bg-white px-3 py-2 text-sm tabular-nums text-[#0a0a0a] focus:border-[#1e3a8a] focus:outline-none focus:ring-1 focus:ring-[#1e3a8a]"
                  />
                  <span className="shrink-0 text-xs font-medium text-[#7d818b]">to</span>
                  <input
                    type="time"
                    value={days[i].closes}
                    onChange={(e) => update(i, { closes: e.target.value })}
                    aria-label={`${dayName} closes`}
                    className="min-w-0 flex-1 rounded-xl border border-[#e2e5eb] bg-white px-3 py-2 text-sm tabular-nums text-[#0a0a0a] focus:border-[#1e3a8a] focus:outline-none focus:ring-1 focus:ring-[#1e3a8a]"
                  />
                </div>
              ) : null}
            </li>
          )
        })}
      </ul>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handleSave}
          disabled={isPending}
          className="inline-flex h-10 items-center rounded-full bg-[#1e3a8a] px-4 text-sm font-semibold text-white disabled:opacity-60"
        >
          {isPending ? 'Saving…' : 'Save hours'}
        </button>
        {error ? <p className="text-sm text-red-600">{error}</p> : null}
        {success ? <p className="text-sm font-medium text-emerald-700">Hours saved</p> : null}
      </div>
    </div>
  )
}
