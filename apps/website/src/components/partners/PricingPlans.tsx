'use client'

import { useState } from 'react'
import { Check } from 'lucide-react'
import { WAITLIST_CTA, WAITLIST_HREF } from '@/components/site/JoinWaitlist'
import { VENDOR_REGISTER_URL } from '@/lib/constants'

type Billing = 'monthly' | 'six' | 'yearly'

const PLANS = [
  {
    id: 'solo',
    name: 'Veno Solo',
    audience: 'For solo pros and new service businesses getting started.',
    popular: false,
    cta: 'Choose Solo',
    monthly: 5_000,
    points: [
      'Listing on the Veno marketplace',
      'Booking page with your logo and services',
      'Calendar and booking management',
      'Online payments, deposits and no-show protection',
      'Client list and visit history',
      'Discounts and promo codes',
      'Booking reminders (push, email, WhatsApp)',
      'Record sales and expenses',
      '30 SMS / WhatsApp messages a month',
      'In-app and email support',
    ],
  },
  {
    id: 'team',
    name: 'Veno Team',
    audience: 'For small teams and busy solo pros with a growing client base.',
    popular: true,
    cta: 'Choose Team',
    monthly: 10_000,
    points: [
      'Everything in Solo',
      'Up to 3 staff accounts',
      'Boosted listing in local search',
      'Branded QR stickers for walk-ins',
      'Packages, memberships and gift cards',
      'Client notes, tags and birthdays',
      'Automatic rebooking reminders',
      'Simple business analytics',
      'Free .com.ng web address on yearly',
      '150 SMS / WhatsApp messages a month',
      'WhatsApp support',
    ],
  },
  {
    id: 'business',
    name: 'Veno Business',
    audience: 'For established businesses with a bigger team and more than one location.',
    popular: false,
    cta: 'Choose Business',
    monthly: 20_000,
    points: [
      'Everything in Team',
      'Up to 10 staff and 3 locations',
      'Top placement and Verified badge',
      'Staff roles and commission tracking',
      'Reports by staff and location',
      'Inventory for retail products (coming soon)',
      'AI retention agent (coming soon)',
      '500 SMS / WhatsApp messages a month',
      'Priority WhatsApp support',
    ],
  },
] as const

const BILLING: { id: Billing; label: string; hint?: string }[] = [
  { id: 'monthly', label: 'Monthly' },
  { id: 'six', label: 'Every 6 months', hint: 'Save 8%' },
  { id: 'yearly', label: 'Yearly', hint: '2 months free' },
]

const naira = (amount: number) => `₦${amount.toLocaleString('en-NG')}`

function quote(monthly: number, billing: Billing) {
  if (billing === 'monthly') {
    return { amount: monthly, period: '/month', save: 0, billed: 'Billed each month' }
  }
  if (billing === 'six') {
    const full = monthly * 6
    // 8% off ≈ half a month free (matches published Solo/Team/Business quotes).
    const amount = monthly * 5 + monthly / 2
    return {
      amount,
      period: ' / 6 months',
      save: full - amount,
      billed: 'Billed every 6 months',
    }
  }
  const full = monthly * 12
  const amount = monthly * 10
  return {
    amount,
    period: ' / year',
    save: full - amount,
    billed: 'Billed once a year',
  }
}

export function PricingPlans({ prelaunch = false }: { prelaunch?: boolean }) {
  const [billing, setBilling] = useState<Billing>('monthly')
  const href = prelaunch ? WAITLIST_HREF : VENDOR_REGISTER_URL

  return (
    <section id="pricing" className="scroll-mt-20 bg-[#f6f7f9] px-6 py-24 sm:py-28">
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-display text-4xl font-bold tracking-tight text-slate-950 sm:text-5xl">
            One platform to run, manage and grow your business.
          </h2>
          <p className="mt-4 text-lg text-slate-600">
            Pick the plan that fits your business today and upgrade as you grow. No commission on your bookings, ever.
          </p>
          <div
            role="radiogroup"
            aria-label="Billing period"
            className="mx-auto mt-8 flex max-w-xl flex-wrap items-center justify-center gap-1 rounded-full bg-white p-1 ring-1 ring-slate-200"
          >
            {BILLING.map((option) => {
              const on = billing === option.id
              return (
                <button
                  key={option.id}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => setBilling(option.id)}
                  className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                    on ? 'bg-navy text-white' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {option.label}
                  {option.hint ? (
                    <span
                      className={`ml-1.5 text-[11px] font-bold ${
                        on ? 'text-white/80' : 'text-navy'
                      }`}
                    >
                      ({option.hint})
                    </span>
                  ) : null}
                </button>
              )
            })}
          </div>
        </div>

        <ul className="mt-12 grid items-stretch gap-4 lg:grid-cols-3">
          {PLANS.map((plan) => {
            const price = quote(plan.monthly, billing)
            return (
              <li
                key={plan.id}
                className={`flex flex-col rounded-3xl p-6 ${
                  plan.popular
                    ? 'bg-navy text-white shadow-xl shadow-navy/20 ring-1 ring-navy'
                    : 'bg-white text-slate-950 ring-1 ring-slate-200'
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <h3 className="font-display text-2xl font-semibold tracking-tight">{plan.name}</h3>
                  {plan.popular ? (
                    <span className="rounded-full bg-white/15 px-2.5 py-1 text-xs font-semibold text-white/90">
                      Most popular
                    </span>
                  ) : null}
                </div>
                <p className={`mt-1 text-sm ${plan.popular ? 'text-white/70' : 'text-slate-600'}`}>
                  {plan.audience}
                </p>
                <p className="mt-6 flex flex-wrap items-baseline gap-x-1.5 gap-y-1">
                  <span className="font-display text-4xl font-semibold tracking-tight tabular-nums">
                    {naira(price.amount)}
                  </span>
                  <span className={`text-sm ${plan.popular ? 'text-white/60' : 'text-slate-500'}`}>
                    {price.period}
                  </span>
                </p>
                <p className={`mt-1 text-sm ${plan.popular ? 'text-white/55' : 'text-slate-500'}`}>
                  {price.save > 0 ? `You save ${naira(price.save)}. ` : null}
                  {price.billed}
                </p>
                <ul className={`mt-6 flex-1 space-y-3 border-t pt-6 ${plan.popular ? 'border-white/15' : 'border-slate-100'}`}>
                  {plan.points.map((point) => (
                    <li
                      key={point}
                      className={`flex items-start gap-2.5 text-sm leading-snug ${
                        plan.popular ? 'text-white/85' : 'text-slate-700'
                      }`}
                    >
                      <Check
                        className={`mt-0.5 h-4 w-4 shrink-0 ${plan.popular ? 'text-white/75' : 'text-navy'}`}
                        aria-hidden
                      />
                      {point}
                    </li>
                  ))}
                </ul>
                <a
                  href={href}
                  className={`mt-8 inline-flex items-center justify-center rounded-2xl px-5 py-3 text-sm font-semibold transition-transform duration-150 hover:-translate-y-0.5 active:scale-[0.98] motion-reduce:transition-none motion-reduce:hover:translate-y-0 ${
                    plan.popular
                      ? 'bg-white text-navy'
                      : 'bg-navy text-white'
                  }`}
                >
                  {prelaunch ? WAITLIST_CTA : plan.cta}
                </a>
              </li>
            )
          })}
        </ul>

        <div className={`mt-10 space-y-2 text-center text-sm text-slate-600`}>
          <p>
            <span className="font-semibold text-slate-900">Founding vendors</span> get Team free for 60 days,
            then 25% off any plan for 12 months.
          </p>
          <p>All prices in Naira. Customers pay a 3% service fee per booking.</p>
        </div>
      </div>
    </section>
  )
}
