'use client'

import { useState, useTransition } from 'react'
import { deleteService } from '@/app/actions/services'
import { useAskConfirm } from '@/components/askConfirm'
import type { ServiceItem } from './ServicesPanel'

function formatPrice(kobo: number) {
  return `₦${(kobo / 100).toLocaleString('en-NG', { minimumFractionDigits: 0 })}`
}

function fmtPayment(mode: string, pct: number | null) {
  if (mode === 'deposit' && pct) return `Deposit ${pct}%`
  return { pay_on_arrival: 'Pay on arrival', deposit: 'Deposit', full_prepayment: 'Full prepayment' }[mode] ?? mode
}

function DeleteBtn({ id, noun }: { id: string; noun: string }) {
  const { askConfirm, dialog } = useAskConfirm()
  const [pending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)

  return (
    <span className="flex shrink-0 flex-col items-end">
      <button
        type="button"
        disabled={pending}
        onClick={() => {
          void (async () => {
            if (!(await askConfirm(`Remove this ${noun}?`, 'Remove'))) return
            setError(null)
            startTransition(async () => {
              const result = await deleteService(id)
              if (result?.error) setError(result.error)
            })
          })()
        }}
        className="rounded-full px-2 py-1 text-xs font-medium text-[#7d818b] transition-colors hover:bg-white hover:text-red-600 disabled:opacity-40"
      >
        {pending ? 'Removing…' : 'Remove'}
      </button>
      {error ? <span className="mt-1 max-w-40 text-right text-xs text-red-600">{error}</span> : null}
      {dialog}
    </span>
  )
}

function MetaBits({ item }: { item: ServiceItem }) {
  const bits: string[] = []
  if (item.durationMinutes > 0) bits.push(`${item.durationMinutes} min`)
  if (item.priceKobo > 0) bits.push(formatPrice(item.priceKobo))
  if (bits.length === 0) return null
  return (
    <p className="mt-1 text-sm tabular-nums text-[#4a4e57] sm:mt-0">
      {bits.join(' · ')}
    </p>
  )
}

export function ItemList({
  items,
  emptyLabel,
  emptyHint,
  noun,
}: {
  items: ServiceItem[]
  emptyLabel: string
  emptyHint?: string
  noun: string
}) {
  if (items.length === 0) {
    return (
      <div className="rounded-2xl bg-[#f7f8fa] px-5 py-6 text-center">
        <p className="text-sm font-medium text-[#4a4e57]">{emptyLabel}</p>
        {emptyHint ? <p className="mt-1 text-sm text-[#7d818b]">{emptyHint}</p> : null}
      </div>
    )
  }

  return (
    <ul className="divide-y divide-[#eef0f3] overflow-hidden rounded-2xl bg-[#f7f8fa]">
      {items.map((item) => (
        <li key={item.id} className="px-4 py-3.5">
          {/* Mobile: stacked. Desktop: name left, meta + remove right. */}
          <div className="flex items-start gap-3 sm:items-center">
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium leading-snug text-[#0a0a0a] break-words">
                {item.name}
              </p>
              {item.priceKobo > 0 || item.paymentMode ? (
                <p className="mt-0.5 text-xs text-[#7d818b]">
                  {fmtPayment(item.paymentMode, item.depositPercent)}
                </p>
              ) : null}
              <div className="sm:hidden">
                <MetaBits item={item} />
              </div>
            </div>

            <div className="hidden shrink-0 items-center gap-4 sm:flex">
              {item.durationMinutes > 0 ? (
                <span className="text-sm tabular-nums text-[#4a4e57]">{item.durationMinutes} min</span>
              ) : null}
              {item.priceKobo > 0 ? (
                <span className="w-24 text-right text-sm font-semibold tabular-nums text-[#0a0a0a]">
                  {formatPrice(item.priceKobo)}
                </span>
              ) : null}
              <DeleteBtn id={item.id} noun={noun} />
            </div>

            <div className="sm:hidden">
              <DeleteBtn id={item.id} noun={noun} />
            </div>
          </div>
        </li>
      ))}
    </ul>
  )
}
