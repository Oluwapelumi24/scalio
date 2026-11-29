'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useActionState, useEffect, useRef, useState } from 'react'
import { createStaff } from '@/app/actions/staff'
import { SelectMenu } from '@/components/SelectMenu'
import { STAFF_ROLES } from '@/lib/roles'

const BACK_HREF = '/dashboard/storefront?tab=team'

export function CreateStaffForm() {
  const router = useRouter()
  const [state, formAction, pending] = useActionState(createStaff, null)
  const [role, setRole] = useState('')
  const submitted = useRef(false)
  const hint = STAFF_ROLES.find((option) => option.value === role)?.hint

  useEffect(() => {
    if (!submitted.current) return
    if (state === null) {
      router.push(BACK_HREF)
      router.refresh()
      return
    }
    if (state && 'warning' in state) {
      router.push(`${BACK_HREF}&notice=invite-pending`)
      router.refresh()
    }
  }, [state, router])

  return (
    <form
      action={(fd) => {
        submitted.current = true
        formAction(fd)
      }}
      className="rounded-[20px] bg-white p-5 sm:p-6"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs font-medium text-gray-700">Name *</label>
          <input
            name="name"
            required
            autoFocus
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            placeholder="Full name"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs font-medium text-gray-700">Role *</label>
          <SelectMenu
            name="role"
            required
            value={role}
            onChange={setRole}
            placeholder="Select role…"
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900"
            options={STAFF_ROLES.map((option) => ({ value: option.value, label: option.label }))}
          />
          {hint ? <p className="mt-1.5 text-xs leading-5 text-[#7d818b]">{hint}</p> : null}
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-gray-700">
            Email <span className="font-normal text-gray-400">(sends invite)</span>
          </label>
          <input
            name="email"
            type="email"
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            placeholder="staff@example.com"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-gray-700">Phone</label>
          <input
            name="phone"
            type="tel"
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            placeholder="+234…"
          />
        </div>
      </div>

      {state && 'error' in state ? <p className="mt-3 text-sm text-red-600">{state.error}</p> : null}

      <div className="mt-5 flex items-center gap-3">
        <button
          type="submit"
          disabled={pending}
          className="inline-flex h-10 items-center rounded-full bg-[#1e3a8a] px-4 text-sm font-semibold text-white disabled:opacity-60"
        >
          {pending ? 'Adding…' : 'Add staff member'}
        </button>
        <Link href={BACK_HREF} className="text-sm text-gray-400 hover:text-gray-600">
          Cancel
        </Link>
      </div>
    </form>
  )
}
