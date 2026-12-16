'use client'

import { useState, useTransition } from 'react'
import { CheckCircle2, Download, Search, ChevronUp, ChevronDown } from 'lucide-react'
import { actionSubmitDoubleWarrantyRegistration } from '@/lib/actions/warranty'
import { WARRANTY_BRANDS, WARRANTY_BRAND_OPTIONS, VEHICLE_MAKES_MODELS, VEHICLE_MAKE_OPTIONS, VEHICLE_YEARS } from '@/lib/warranty-config'

type LocationRow = {
  id: string
  name: string
  address: string
  city: string
  state: string
  postal_code: string
  phone_number: string
  primary_contact_email: string
}

type WarrantyRegistration = {
  id: string
  submission_number: number
  location_id: string
  submitted_at: string
  customer_first_name: string
  customer_last_name: string
  customer_email: string
  customer_phone: string
  product_brand: string
  product_line: string
  vehicle_year: number
  vehicle_make: string
  vehicle_model: string
}

type SortKey = 'submission_number' | 'submitted_at' | 'customer_last_name' | 'product_brand' | 'vehicle_year'

const EMPTY_FORM = {
  customerFirstName: '', customerLastName: '', customerEmail: '', customerPhone: '',
  customerAddress: '', customerAddress2: '', customerCity: '', customerState: '',
  customerPostalCode: '', customerCountry: 'United States',
  productBrand: '', productLine: '',
  lotCode: '', datePurchased: '', pricePaid: '',
  vehicleYear: '', vehicleMake: '', vehicleModel: '',
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
}

const INPUT = 'w-full rounded border border-[#d5d5d5] bg-white px-3 py-2 text-sm focus:border-[#555] focus:outline-none'
const SELECT = 'w-full rounded border border-[#d5d5d5] bg-white px-3 py-2 text-sm focus:border-[#555] focus:outline-none'
const LABEL = 'block text-xs font-medium text-[#555] mb-1'
const REQUIRED = ' after:content-["*"] after:ml-0.5 after:text-red-500'

export default function DoubleWarrantyClient({
  locations,
  registrations,
  companyId,
}: {
  locations: LocationRow[]
  registrations: WarrantyRegistration[]
  companyId: string
}) {
  const [selectedLocationId, setSelectedLocationId] = useState(locations[0]?.id ?? '')
  const [activeTab, setActiveTab] = useState<'register' | 'history'>('register')
  const [form, setForm] = useState(EMPTY_FORM)
  const [formStatus, setFormStatus] = useState<'idle' | 'submitting' | 'success'>('idle')
  const [lastSubmissionNumber, setLastSubmissionNumber] = useState<number | null>(null)
  const [isPending, startTransition] = useTransition()

  const [search, setSearch] = useState('')
  const [sortKey, setSortKey] = useState<SortKey>('submitted_at')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc')

  const selectedLocation = locations.find((l) => l.id === selectedLocationId) ?? locations[0]
  const locationRegistrations = registrations.filter((r) => r.location_id === selectedLocationId)

  const filteredRegistrations = locationRegistrations.filter((r) => {
    if (!search) return true
    const q = search.toLowerCase()
    return (
      `${r.customer_first_name} ${r.customer_last_name}`.toLowerCase().includes(q) ||
      r.customer_email.toLowerCase().includes(q) ||
      r.product_brand.toLowerCase().includes(q) ||
      r.product_line.toLowerCase().includes(q) ||
      String(r.submission_number).includes(q)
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

  function setField(key: keyof typeof EMPTY_FORM, value: string) {
    setForm((f) => {
      const next = { ...f, [key]: value }
      if (key === 'productBrand') next.productLine = ''
      if (key === 'vehicleYear') { next.vehicleMake = ''; next.vehicleModel = '' }
      if (key === 'vehicleMake') next.vehicleModel = ''
      return next
    })
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setFormStatus('submitting')
    startTransition(async () => {
      const result = await actionSubmitDoubleWarrantyRegistration(selectedLocationId, companyId, form)
      if (result.ok) {
        setLastSubmissionNumber(result.submissionNumber ?? null)
        setFormStatus('success')
      } else {
        setFormStatus('idle')
        alert(result.error ?? 'Submission failed.')
      }
    })
  }

  function handleRegisterAnother() {
    setForm(EMPTY_FORM)
    setFormStatus('idle')
  }

  const PANEL = 'overflow-hidden rounded border border-[#d5d5d5] bg-white'

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold">Double Warranty</h1>
        <p className="text-muted-foreground text-sm">Register customer products for RealTruck&apos;s double warranty program.</p>
      </div>

      {/* Location selector */}
      {locations.length > 1 ? (
        <div>
          <p className="text-xs font-medium text-[#555] mb-2 uppercase tracking-wide">Select Location</p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {locations.map((loc) => (
              <button
                key={loc.id}
                onClick={() => setSelectedLocationId(loc.id)}
                className={`rounded border p-4 text-left transition-colors ${
                  selectedLocationId === loc.id
                    ? 'border-[#FFC60B] bg-[#FFC60B]/5'
                    : 'border-[#d5d5d5] bg-white hover:border-[#999]'
                }`}
              >
                <p className="font-semibold text-sm">{loc.name}</p>
                <p className="text-xs text-muted-foreground mt-1">{loc.address}</p>
                <p className="text-xs text-muted-foreground">{loc.city}, {loc.state} {loc.postal_code}</p>
                {selectedLocationId === loc.id && (
                  <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#1E1E1E]">
                    <CheckCircle2 size={12} className="text-[#FFC60B]" fill="currentColor" /> Selected
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className={`${PANEL} p-4`}>
          <p className="text-xs font-medium text-[#555] uppercase tracking-wide mb-2">Location</p>
          <p className="font-semibold">{selectedLocation?.name}</p>
          <p className="text-xs text-muted-foreground">{selectedLocation?.address}, {selectedLocation?.city}, {selectedLocation?.state}</p>
        </div>
      )}

      {/* Tabs */}
      <div className="border-b border-[#d5d5d5]">
        <div className="flex gap-0">
          {(['register', 'history'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-5 py-2.5 text-sm font-medium border-b-2 transition-colors ${
                activeTab === tab
                  ? 'border-[#1E1E1E] text-[#1E1E1E]'
                  : 'border-transparent text-muted-foreground hover:text-[#1E1E1E]'
              }`}
            >
              {tab === 'register' ? 'New Registration' : `Registration History (${locationRegistrations.length})`}
            </button>
          ))}
        </div>
      </div>

      {/* New Registration Tab */}
      {activeTab === 'register' && (
        formStatus === 'success' ? (
          <div className={`${PANEL} p-6`}>
            <div className="rounded border border-[#FFC60B] bg-[#FFC60B]/10 p-5">
              <p className="font-semibold text-[#1E1E1E]">Thank you — warranty registration received.</p>
              {lastSubmissionNumber && (
                <p className="text-sm text-muted-foreground mt-1">Submission #{lastSubmissionNumber}</p>
              )}
              <p className="text-sm text-muted-foreground mt-2">
                If customer service needs to get a hold of you for additional information please allow 24–48 hours.
              </p>
              <button
                onClick={handleRegisterAnother}
                className="mt-4 text-sm font-medium text-[#1E1E1E] underline hover:no-underline"
              >
                Register another product →
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className={`${PANEL} divide-y divide-[#f0f0f0]`}>
            {/* Consumer Information */}
            <div className="p-6">
              <h2 className="text-base font-semibold mb-4">Consumer Information</h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className={LABEL + REQUIRED}>Email Address</label>
                  <input type="email" required className={INPUT} value={form.customerEmail} onChange={(e) => setField('customerEmail', e.target.value)} />
                </div>
                <div>
                  <label className={LABEL + REQUIRED}>First Name</label>
                  <input type="text" required className={INPUT} value={form.customerFirstName} onChange={(e) => setField('customerFirstName', e.target.value)} />
                </div>
                <div>
                  <label className={LABEL + REQUIRED}>Last Name</label>
                  <input type="text" required className={INPUT} value={form.customerLastName} onChange={(e) => setField('customerLastName', e.target.value)} />
                </div>
                <div className="sm:col-span-2">
                  <label className={LABEL + REQUIRED}>Address Line 1</label>
                  <input type="text" required className={INPUT} value={form.customerAddress} onChange={(e) => setField('customerAddress', e.target.value)} />
                </div>
                <div>
                  <label className={LABEL}>Address Line 2</label>
                  <input type="text" className={INPUT} value={form.customerAddress2} onChange={(e) => setField('customerAddress2', e.target.value)} />
                </div>
                <div>
                  <label className={LABEL + REQUIRED}>ZIP / Postal Code</label>
                  <input type="text" required className={INPUT} value={form.customerPostalCode} onChange={(e) => setField('customerPostalCode', e.target.value)} />
                </div>
                <div>
                  <label className={LABEL + REQUIRED}>City</label>
                  <input type="text" required className={INPUT} value={form.customerCity} onChange={(e) => setField('customerCity', e.target.value)} />
                </div>
                <div>
                  <label className={LABEL + REQUIRED}>State / Province</label>
                  <input type="text" required className={INPUT} value={form.customerState} onChange={(e) => setField('customerState', e.target.value)} />
                </div>
                <div>
                  <label className={LABEL + REQUIRED}>Country</label>
                  <select required className={SELECT} value={form.customerCountry} onChange={(e) => setField('customerCountry', e.target.value)}>
                    <option value="United States">United States</option>
                    <option value="Canada">Canada</option>
                    <option value="Mexico">Mexico</option>
                  </select>
                </div>
                <div>
                  <label className={LABEL + REQUIRED}>Phone</label>
                  <input type="tel" required className={INPUT} value={form.customerPhone} onChange={(e) => setField('customerPhone', e.target.value)} />
                </div>
              </div>
            </div>

            {/* Product Purchased */}
            <div className="p-6">
              <h2 className="text-base font-semibold mb-4">Product Purchased</h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <label className={LABEL + REQUIRED}>Product Brand</label>
                  <select required className={SELECT} value={form.productBrand} onChange={(e) => setField('productBrand', e.target.value)}>
                    <option value="">—</option>
                    {WARRANTY_BRAND_OPTIONS.map((b) => <option key={b} value={b}>{b}</option>)}
                  </select>
                </div>
                <div>
                  <label className={LABEL + REQUIRED}>Product Line</label>
                  <select required disabled={!form.productBrand} className={SELECT} value={form.productLine} onChange={(e) => setField('productLine', e.target.value)}>
                    <option value="">{form.productBrand ? 'Select Line' : 'Select Brand First'}</option>
                    {(WARRANTY_BRANDS[form.productBrand] ?? []).map((l) => <option key={l} value={l}>{l}</option>)}
                  </select>
                </div>
                <div>
                  <label className={LABEL}>LOT Code / Serial #</label>
                  <p className="text-[10px] text-muted-foreground mb-1">Found on product, box label, or receipt.</p>
                  <input type="text" className={INPUT} value={form.lotCode} onChange={(e) => setField('lotCode', e.target.value)} />
                </div>
                <div>
                  <label className={LABEL + REQUIRED}>Date Purchased</label>
                  <input type="date" required className={INPUT} value={form.datePurchased} onChange={(e) => setField('datePurchased', e.target.value)} />
                </div>
                <div>
                  <label className={LABEL + REQUIRED}>Price Paid</label>
                  <input type="number" required min="0" step="0.01" className={INPUT} placeholder="0.00" value={form.pricePaid} onChange={(e) => setField('pricePaid', e.target.value)} />
                </div>
              </div>
            </div>

            {/* Vehicle Information */}
            <div className="p-6">
              <h2 className="text-base font-semibold mb-4">Vehicle Information</h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className={LABEL + REQUIRED}>Year</label>
                  <select required className={SELECT} value={form.vehicleYear} onChange={(e) => setField('vehicleYear', e.target.value)}>
                    <option value="">—</option>
                    {VEHICLE_YEARS.map((y) => <option key={y} value={String(y)}>{y}</option>)}
                  </select>
                </div>
                <div>
                  <label className={LABEL + REQUIRED}>Make</label>
                  <select required disabled={!form.vehicleYear} className={SELECT} value={form.vehicleMake} onChange={(e) => setField('vehicleMake', e.target.value)}>
                    <option value="">{form.vehicleYear ? '—' : 'Select Year First'}</option>
                    {VEHICLE_MAKE_OPTIONS.map((m) => <option key={m} value={m}>{m}</option>)}
                  </select>
                </div>
                <div>
                  <label className={LABEL + REQUIRED}>Model</label>
                  <select required disabled={!form.vehicleMake} className={SELECT} value={form.vehicleModel} onChange={(e) => setField('vehicleModel', e.target.value)}>
                    <option value="">{form.vehicleMake ? '—' : 'Select Make First'}</option>
                    {(VEHICLE_MAKES_MODELS[form.vehicleMake] ?? []).map((m) => <option key={m} value={m}>{m}</option>)}
                  </select>
                </div>
              </div>
            </div>

            {/* Submit */}
            <div className="p-6">
              <button
                type="submit"
                disabled={formStatus === 'submitting' || isPending}
                className="rounded bg-[#FFC60B] px-6 py-2.5 text-sm font-semibold text-[#1E1E1E] hover:bg-[#e6b200] disabled:opacity-60"
              >
                {formStatus === 'submitting' ? 'Submitting…' : 'Submit'}
              </button>
            </div>
          </form>
        )
      )}

      {/* Registration History Tab */}
      {activeTab === 'history' && (
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search registrations…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded border border-[#d5d5d5] bg-white pl-8 pr-3 py-2 text-sm focus:border-[#555] focus:outline-none"
              />
            </div>
            <button className="flex items-center gap-1.5 rounded border border-[#d5d5d5] bg-white px-3 py-2 text-xs font-medium hover:bg-[#f8f8f8]">
              <Download size={12} /> Download CSV
            </button>
            <span className="text-xs text-muted-foreground">{filteredRegistrations.length} registration{filteredRegistrations.length !== 1 ? 's' : ''}</span>
          </div>

          <div className={PANEL}>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[#f0f0f0] bg-[#fafafa]">
                    {([
                      ['submission_number', 'Submission #'],
                      ['submitted_at', 'Date'],
                      ['customer_last_name', 'Customer'],
                      ['product_brand', 'Product'],
                      ['vehicle_year', 'Vehicle'],
                    ] as [SortKey, string][]).map(([key, label]) => (
                      <th key={key} className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">
                        <button onClick={() => handleSort(key)} className="flex items-center gap-1 hover:text-foreground">
                          {label} <SortIcon k={key} />
                        </button>
                      </th>
                    ))}
                    <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">Email</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">Phone</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f0f0f0]">
                  {filteredRegistrations.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-8 text-center text-sm text-muted-foreground">
                        {locationRegistrations.length === 0 ? 'No registrations for this location yet.' : 'No results match your search.'}
                      </td>
                    </tr>
                  ) : filteredRegistrations.map((r) => (
                    <tr key={r.id} className="hover:bg-[#fafafa]">
                      <td className="px-4 py-3 font-medium tabular-nums">{r.submission_number}</td>
                      <td className="px-4 py-3 text-muted-foreground">{formatDate(r.submitted_at)}</td>
                      <td className="px-4 py-3">{r.customer_first_name} {r.customer_last_name}</td>
                      <td className="px-4 py-3">{r.product_brand} — {r.product_line}</td>
                      <td className="px-4 py-3 text-muted-foreground">{r.vehicle_year} {r.vehicle_make} {r.vehicle_model}</td>
                      <td className="px-4 py-3 text-muted-foreground">
                        <a href={`mailto:${r.customer_email}`} className="hover:underline">{r.customer_email}</a>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">{r.customer_phone}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
