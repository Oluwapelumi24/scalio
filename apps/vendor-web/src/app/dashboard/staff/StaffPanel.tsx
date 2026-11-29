import Link from 'next/link'
import { apiFetch } from '@/lib/api'
import { requireToken } from '@/lib/session'
import { STAFF_ACCOUNT_LABEL, staffAccount } from '@veno/shared-types'
import { ROLE_LABELS } from '@/lib/roles'
import { DeleteStaffButton } from './DeleteStaffButton'

interface StaffMember {
  id: string
  name: string
  email: string | null
  phone: string | null
  role: string
  hasActivatedAccount: boolean
}

export async function StaffPanel() {
  const token = await requireToken()

  let staffList: StaffMember[] = []
  try {
    staffList = await apiFetch<StaffMember[]>('/vendor-admin/staff', token)
  } catch {
    /* show empty state */
  }

  return (
    <div className="space-y-4">
      {staffList.length === 0 ? (
        <div className="rounded-[20px] bg-white px-6 py-12 text-center">
          <p className="text-sm font-medium text-[#4a4e57]">No team members yet</p>
          <p className="mt-1 text-sm text-[#7d818b]">Add the people who take bookings or run the desk.</p>
        </div>
      ) : (
        <ul className="divide-y divide-[#eef0f3] overflow-hidden rounded-[20px] bg-white">
          {staffList.map((s) => (
            <li key={s.id} className="px-4 py-4 sm:px-5">
              <div className="flex items-start gap-3">
                <div className="min-w-0 flex-1">
                  <Link
                    href={`/dashboard/staff/${s.id}`}
                    className="text-sm font-semibold leading-snug text-[#0a0a0a] hover:text-[#1e3a8a]"
                  >
                    {s.name}
                  </Link>
                  <p className="mt-0.5 text-sm text-[#4a4e57]">{ROLE_LABELS[s.role] ?? s.role}</p>
                  {s.email ? (
                    <p className="mt-1 truncate text-xs text-[#7d818b]">{s.email}</p>
                  ) : (
                    <p className="mt-1 text-xs text-[#7d818b]">No email</p>
                  )}
                  <div className="mt-2 sm:hidden">
                    <StaffAccountBadge member={s} />
                  </div>
                </div>

                <div className="hidden shrink-0 flex-col items-end gap-2 sm:flex">
                  <StaffAccountBadge member={s} />
                  <div className="flex items-center gap-3">
                    <Link
                      href={`/dashboard/staff/${s.id}`}
                      className="text-xs font-medium text-[#1e3a8a] hover:underline"
                    >
                      Hours & time off
                    </Link>
                    <DeleteStaffButton staffId={s.id} />
                  </div>
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between gap-3 border-t border-[#f0f2f5] pt-3 sm:hidden">
                <Link
                  href={`/dashboard/staff/${s.id}`}
                  className="text-xs font-semibold text-[#1e3a8a]"
                >
                  Hours & time off
                </Link>
                <DeleteStaffButton staffId={s.id} />
              </div>
            </li>
          ))}
        </ul>
      )}

      <Link
        href="/dashboard/staff/new"
        className="flex items-center gap-2 text-sm font-medium text-[#1e3a8a]"
      >
        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#1e3a8a] text-sm font-bold leading-none text-white">
          +
        </span>
        Add staff member
      </Link>
    </div>
  )
}

function StaffAccountBadge({ member }: { member: StaffMember }) {
  const account = staffAccount(member)
  const label = STAFF_ACCOUNT_LABEL[account]
  if (account === 'no_portal') return <span className="text-xs text-[#7d818b]">{label}</span>
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${
        account === 'active' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-800'
      }`}
    >
      {label}
    </span>
  )
}
