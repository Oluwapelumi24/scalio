'use client'

import { useActionState, useState, useTransition } from 'react'
import { addBlackoutDate, removeBlackoutDate } from '@/app/actions/schedule'

interface BlackoutDate {
  id: string
  date: string
  reason: string | null
}

function formatDate(iso: string) {
  const d = new Date(`${iso}T12:00:00`)
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })
}

export function BlackoutDatesForm({ initialBlackouts }: { initialBlackouts: BlackoutDate[] }) {
  const [addState, formAction, pending] = useActionState(addBlackoutDate, null)
  const [removeIsPending, startRemoveTransition] = useTransition()
  const [removeError, setRemoveError] = useState<string | null>(null)

  const handleRemove = (id: string) => {
    setRemoveError(null)
    startRemoveTransition(async () => {
      const result = await removeBlackoutDate(id)
      if (result?.error) setRemoveError(result.error)
    })
  }

  return (
    <div>
      {initialBlackouts.length > 0 ? (
        <ul className="mb-4 space-y-2">
          {initialBlackouts.map((b) => (
            <li
              key={b.id}
              className="flex items-start justify-between gap-3 rounded-2xl bg-[#f7f8fa] px-3.5 py-3"
            >
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#0a0a0a]">{formatDate(b.date)}</p>
                {b.reason ? <p className="mt-0.5 text-sm text-[#4a4e57]">{b.reason}</p> : null}
              </div>
              <button
                type="button"
                disabled={removeIsPending}
                onClick={() => handleRemove(b.id)}
                className="shrink-0 rounded-full px-2 py-1 text-xs font-medium text-[#7d818b] transition-colors hover:bg-white hover:text-red-600 disabled:opacity-50"
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <div className="mb-4 rounded-2xl bg-[#f7f8fa] px-4 py-5 text-center">
          <p className="text-sm text-[#7d818b]">No closed dates yet</p>
        </div>
      )}

      {removeError ? <p className="mb-3 text-sm text-red-600">{removeError}</p> : null}

      <form action={formAction} className="space-y-3">
        <div>
          <label className="mb-1 block text-xs font-medium text-gray-700">Date *</label>
          <input
            name="date"
            type="date"
            required
            className="w-full rounded-xl border border-[#e2e5eb] bg-white px-3 py-2.5 text-sm text-gray-900 focus:border-[#1e3a8a] focus:outline-none focus:ring-1 focus:ring-[#1e3a8a]"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-gray-700">Reason</label>
          <input
            name="reason"
            className="w-full rounded-xl border border-[#e2e5eb] bg-white px-3 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:border-[#1e3a8a] focus:outline-none focus:ring-1 focus:ring-[#1e3a8a]"
            placeholder="e.g. Public holiday"
          />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={pending}
            className="inline-flex h-10 items-center rounded-full bg-[#1e3a8a] px-4 text-sm font-semibold text-white disabled:opacity-60"
          >
            {pending ? 'Adding…' : 'Add closed date'}
          </button>
          {addState?.error ? <p className="text-sm text-red-600">{addState.error}</p> : null}
        </div>
      </form>
    </div>
  )
}
