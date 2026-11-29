import Link from 'next/link'
import { apiFetch } from '@/lib/api'
import { requireToken } from '@/lib/session'
import { serviceExamples, type VendorProfile } from '@/lib/categories'
import { ItemList } from './ItemList'

export interface ServiceItem {
  id: string
  serviceType: 'package' | 'service'
  name: string
  durationMinutes: number
  priceKobo: number
  paymentMode: string
  depositPercent: number | null
}

function AddLink({ type, label }: { type: 'service' | 'package'; label: string }) {
  return (
    <Link
      href={`/dashboard/services/new?type=${type}`}
      className="flex items-center gap-2 text-sm font-medium text-[#1e3a8a]"
    >
      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#1e3a8a] text-sm font-bold leading-none text-white">
        +
      </span>
      {label}
    </Link>
  )
}

export async function ServicesPanel() {
  const token = await requireToken()

  let items: ServiceItem[] = []
  try {
    items = await apiFetch<ServiceItem[]>('/vendor-admin/services', token)
  } catch {
    /* show empty state */
  }

  const profile = await apiFetch<VendorProfile>('/vendor-admin/profile', token).catch(() => null)
  const examples = serviceExamples(profile?.category)

  const packages = items.filter((i) => i.serviceType === 'package')
  const services = items.filter((i) => i.serviceType === 'service')

  return (
    <div className="space-y-4">
      <section className="rounded-[20px] bg-white p-5 sm:p-6">
        <h2 className="text-base font-semibold text-[#0a0a0a]">Services</h2>
        <p className="mt-1 text-sm leading-6 text-[#4a4e57]">{examples.servicesHelp}</p>
        <div className="mt-5">
          <ItemList
            items={services}
            noun="service"
            emptyLabel="No services yet."
            emptyHint="Add at least one service so customers can book you."
          />
        </div>
        <div className="mt-4">
          <AddLink type="service" label="Add service" />
        </div>
      </section>

      <section className="rounded-[20px] bg-white p-5 sm:p-6">
        <h2 className="text-base font-semibold text-[#0a0a0a]">Packages</h2>
        <p className="mt-1 text-sm leading-6 text-[#4a4e57]">{examples.packagesHelp}</p>
        <div className="mt-5">
          <ItemList
            items={packages}
            noun="package"
            emptyLabel="No packages yet."
            emptyHint="Add one so customers have a booking type to pick."
          />
        </div>
        <div className="mt-4">
          <AddLink type="package" label="Add package" />
        </div>
      </section>
    </div>
  )
}
