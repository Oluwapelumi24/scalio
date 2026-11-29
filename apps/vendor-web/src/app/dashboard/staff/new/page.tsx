import Link from 'next/link'
import { redirect } from 'next/navigation'
import { apiFetch } from '@/lib/api'
import { requireToken } from '@/lib/session'
import { MANAGER_ROLES } from '@/lib/personalisation'
import { CreateStaffForm } from '../StaffForm'

export default async function NewStaffPage() {
  const token = await requireToken()
  const me = await apiFetch<{ role: string }>('/vendor-auth/me', token)
  if (!MANAGER_ROLES.includes(me.role)) redirect('/dashboard')

  return (
    <div className="mx-auto max-w-xl">
      <div className="mb-6">
        <Link href="/dashboard/storefront?tab=team" className="text-sm font-semibold text-[#1e3a8a]">
          ← Team
        </Link>
        <h1 className="mt-3 text-2xl font-bold tracking-tight text-[#0a0a0a]">Add staff member</h1>
        <p className="mt-1 text-sm leading-6 text-[#4a4e57]">
          People with an email get an invite to set their password and sign in.
        </p>
      </div>
      <CreateStaffForm />
    </div>
  )
}
