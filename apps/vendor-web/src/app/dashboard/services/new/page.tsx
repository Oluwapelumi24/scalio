import Link from 'next/link'
import { redirect } from 'next/navigation'
import { apiFetch } from '@/lib/api'
import { requireToken } from '@/lib/session'
import { MANAGER_ROLES } from '@/lib/personalisation'
import { serviceExamples, type VendorProfile } from '@/lib/categories'
import { AddItemForm } from '../AddItemForm'

function parseType(raw: string | undefined): 'service' | 'package' {
  return raw === 'package' ? 'package' : 'service'
}

export default async function NewServiceItemPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string }>
}) {
  const token = await requireToken()
  const me = await apiFetch<{ role: string }>('/vendor-auth/me', token)
  if (!MANAGER_ROLES.includes(me.role)) redirect('/dashboard')

  const serviceType = parseType((await searchParams).type)
  const profile = await apiFetch<VendorProfile>('/vendor-admin/profile', token).catch(() => null)
  const examples = serviceExamples(profile?.category)
  const noun = serviceType === 'package' ? 'package' : 'service'
  const placeholder =
    serviceType === 'package' ? examples.packagePlaceholder : examples.servicePlaceholder

  return (
    <div className="mx-auto max-w-xl">
      <div className="mb-6">
        <Link href="/dashboard/storefront?tab=services" className="text-sm font-semibold text-[#1e3a8a]">
          ← Services
        </Link>
        <h1 className="mt-3 text-2xl font-bold tracking-tight text-[#0a0a0a]">
          Add {noun}
        </h1>
        <p className="mt-1 text-sm leading-6 text-[#4a4e57]">
          {serviceType === 'package' ? examples.packagesHelp : examples.servicesHelp}
        </p>
      </div>
      <AddItemForm serviceType={serviceType} placeholder={placeholder} />
    </div>
  )
}
