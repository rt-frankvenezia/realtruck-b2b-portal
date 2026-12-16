'use client'

import { useState } from 'react'
import { Search, Download, ChevronUp, ChevronDown, ChevronRight } from 'lucide-react'

type Registration = {
  id: string
  submission_number: number
  location_id: string
  company_id: string
  submitted_at: string
  customer_first_name: string
  customer_last_name: string
  customer_email: string
  customer_phone: string
  customer_address: string
  customer_address2?: string
  customer_city: string
  customer_state: string
  customer_postal_code: string
  customer_country: string
  product_brand: string
  product_line: string
  lot_code?: string
  date_purchased: string
  price_paid: number
  vehicle_year: number
  vehicle_make: string
  vehicle_model: string
  submitted_by_user_id?: string | null
  legacy_registration_id?: string | null
}

type SortKey = 'submission_number' | 'submitted_at' | 'customer_last_name' | 'product_brand'

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
}

function formatCurrencySimple(n: number) {
  return `$${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

export default function AdminDoubleWarrantyClient({
  registrations,
  locationMap,
  userMap,
  viewerRole,
}: {
  registrations: Registration[]
  locationMap: Record<string, any>
  userMap: Record<string, any>
  viewerRole: string
}) {
  const [search, setSearch] = useState('')
  const [sortKey, setSortKey] = useState<SortKey>('submitted_at')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc')
  const [expandedId, setExpandedId] = useState<string | null>(null)

  const filtered = registrations.filter((r) => {
    if (!search) return true
    const q = search.toLowerCase()
    const loc = locationMap[r.location_id]
    return (
      `${r.customer_first_name} ${r.customer_last_name}`.toLowerCase().includes(q) ||
      r.customer_email.toLowerCase().includes(q) ||
      r.product_brand.toLowerCase().includes(q) ||
      r.product_line.toLowerCase().includes(q) ||
      String(r.submission_number).includes(q) ||
      (loc?.name ?? '').toLowerCase().includes(q) ||
      (loc?.companies?.name ?? '').toLowerCase().includes(q) ||
      (r.lot_code ?? '').toLowerCase().includes(q)
    )
  }).sort((a, b) => {
    let av: string | number = a[sortKey]
    let bv: string | number = b[sortKey]
    if (sortKey === 'submitted_at') { av = new Date(av as string).getTime(); bv = new Date(bv as string).getTime() }
    if (sortDir === 'asc') return av > bv ? 1 : -1
    return av < bv ? 1 : -1
  })

  function handleSort(key: SortKey) {
    if (sortKey === key) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    else { setSortKey(key); setSortDir('desc') }
  }

  function SortIcon({ k }: { k: SortKey }) {
    if (sortKey !== k) return <ChevronUp size={12} className="opacity-20" />
    return sortDir === 'asc' ? <ChevronUp size={12} /> : <ChevronDown size={12} />
  }

  const PANEL = 'overflow-hidden rounded border border-[#d5d5d5] bg-white'

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold">Double Warranty Registrations</h1>
        <p className="text-sm text-muted-foreground">
          {viewerRole === 'realtruck_admin'
            ? 'All dealer registrations across the network.'
            : 'Registrations for your assigned dealers.'}
        </p>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-md">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search by dealer, customer, product, serial, or submission #…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded border border-[#d5d5d5] bg-white pl-8 pr-3 py-2 text-sm focus:border-[#555] focus:outline-none"
          />
        </div>
        <button className="flex items-center gap-1.5 rounded border border-[#d5d5d5] bg-white px-3 py-2 text-xs font-medium hover:bg-[#f8f8f8]">
          <Download size={12} /> Export CSV
        </button>
        <span className="text-xs text-muted-foreground">{filtered.length} registration{filtered.length !== 1 ? 's' : ''}</span>
      </div>

      <div className={PANEL}>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#f0f0f0] bg-[#fafafa]">
                <th className="w-8 px-2 py-3" />
                {([
                  ['submission_number', 'Submission #'],
                  ['submitted_at', 'Date'],
                  ['customer_last_name', 'Customer'],
                  ['product_brand', 'Product'],
                ] as [SortKey, string][]).map(([key, label]) => (
                  <th key={key} className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">
                    <button onClick={() => handleSort(key)} className="flex items-center gap-1 hover:text-foreground">
                      {label} <SortIcon k={key} />
                    </button>
                  </th>
                ))}
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">Vehicle</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">Dealer</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">Email</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f0f0f0]">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-4 py-8 text-center text-sm text-muted-foreground">
                    {registrations.length === 0 ? 'No registrations found.' : 'No results match your search.'}
                  </td>
                </tr>
              ) : filtered.map((r) => {
                const loc = locationMap[r.location_id]
                const submitter = r.submitted_by_user_id ? userMap[r.submitted_by_user_id] : null
                const isExpanded = expandedId === r.id

                return (
                  <>
                    <tr
                      key={r.id}
                      className="hover:bg-[#fafafa] cursor-pointer"
                      onClick={() => setExpandedId(isExpanded ? null : r.id)}
                    >
                      <td className="px-2 py-3 text-muted-foreground">
                        <ChevronRight size={14} className={`transition-transform ${isExpanded ? 'rotate-90' : ''}`} />
                      </td>
                      <td className="px-4 py-3 font-medium tabular-nums">{r.submission_number}</td>
                      <td className="px-4 py-3 text-muted-foreground">{formatDate(r.submitted_at)}</td>
                      <td className="px-4 py-3">{r.customer_first_name} {r.customer_last_name}</td>
                      <td className="px-4 py-3">{r.product_brand} — {r.product_line}</td>
                      <td className="px-4 py-3 text-muted-foreground">{r.vehicle_year} {r.vehicle_make} {r.vehicle_model}</td>
                      <td className="px-4 py-3 text-muted-foreground">{loc?.name ?? r.location_id}</td>
                      <td className="px-4 py-3 text-muted-foreground">
                        <a href={`mailto:${r.customer_email}`} className="hover:underline" onClick={(e) => e.stopPropagation()}>{r.customer_email}</a>
                      </td>
                    </tr>
                    {isExpanded && (
                      <tr key={`${r.id}-detail`}>
                        <td colSpan={9} className="bg-[#fafafa] px-6 py-4 border-b border-[#f0f0f0]">
                          <div className="grid grid-cols-2 gap-x-10 gap-y-2 text-sm md:grid-cols-3 lg:grid-cols-4">
                            <DetailField label="Submission #" value={String(r.submission_number)} />
                            <DetailField label="Submitted" value={formatDate(r.submitted_at)} />
                            <DetailField label="Submitted By" value={submitter ? submitter.name : (r.submitted_by_user_id ?? '—')} />
                            <DetailField label="Legacy Registration ID" value={r.legacy_registration_id ?? '—'} />
                            <DetailField label="Customer" value={`${r.customer_first_name} ${r.customer_last_name}`} />
                            <DetailField label="Email" value={r.customer_email} />
                            <DetailField label="Phone" value={r.customer_phone} />
                            <DetailField label="Address" value={[r.customer_address, r.customer_address2, r.customer_city, r.customer_state, r.customer_postal_code, r.customer_country].filter(Boolean).join(', ')} />
                            <DetailField label="Brand" value={r.product_brand} />
                            <DetailField label="Product Line" value={r.product_line} />
                            <DetailField label="LOT / Serial #" value={r.lot_code || '—'} />
                            <DetailField label="Date Purchased" value={r.date_purchased} />
                            <DetailField label="Price Paid" value={formatCurrencySimple(r.price_paid)} />
                            <DetailField label="Vehicle" value={`${r.vehicle_year} ${r.vehicle_make} ${r.vehicle_model}`} />
                            <DetailField label="Location" value={loc?.name ?? r.location_id} />
                            <DetailField label="Dealer" value={loc?.companies?.name ?? '—'} />
                          </div>
                        </td>
                      </tr>
                    )}
                  </>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

function DetailField({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="text-sm">{value}</p>
    </div>
  )
}
