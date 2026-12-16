'use client'

import { useState, useTransition } from 'react'
import { CheckCircle2, Download, Search, ChevronUp, ChevronDown, ExternalLink } from 'lucide-react'
import { actionSubmitDoubleWarrantyRegistration } from '@/lib/actions/warranty'
import { WARRANTY_BRANDS, WARRANTY_BRAND_OPTIONS, VEHICLE_MAKES_MODELS, VEHICLE_MAKE_OPTIONS, VEHICLE_YEARS, US_STATES, CA_PROVINCES } from '@/lib/warranty-config'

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

const INPUT = 'w-full rounded border border-[#d5d5d5] bg-white px-3 py-2 text-sm focus:border-[#555] focus:outline-none disabled:bg-[#f5f5f5] disabled:text-muted-foreground'
const INPUT_ERROR = 'w-full rounded border border-destructive bg-white px-3 py-2 text-sm focus:border-destructive focus:outline-none'
const LABEL = 'block text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-1'
const REQUIRED = ' after:content-["*"] after:ml-0.5 after:text-destructive'

function Field({ label, required, hint, error, children }: { label: string; required?: boolean; hint?: string; error?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <label className={LABEL + (required ? REQUIRED : '')}>{label}</label>
      {hint && <p className="text-[11px] text-muted-foreground -mt-0.5 mb-0.5">{hint}</p>}
      {children}
      {error && <p className="text-[11px] text-destructive">{error}</p>}
    </div>
  )
}

function SectionCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-[#d5d5d5] bg-white">
      <div className="border-b bg-[#1E1E1E] px-5 py-3">
        <h2 className="font-semibold text-white">{title}</h2>
      </div>
      <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2">
        {children}
      </div>
    </div>
  )
}

function validateForm(form: typeof EMPTY_FORM): Record<string, string> {
  const errors: Record<string, string> = {}

  if (form.customerPhone && !/^\+?[\d\s\-().]{7,20}$/.test(form.customerPhone)) {
    errors.customerPhone = 'Enter a valid phone number.'
  }

  if (form.customerPostalCode) {
    if (form.customerCountry === 'United States' && !/^\d{5}(-\d{4})?$/.test(form.customerPostalCode)) {
      errors.customerPostalCode = 'Enter a valid US ZIP code (e.g. 80202 or 80202-1234).'
    } else if (form.customerCountry === 'Canada' && !/^[A-Za-z]\d[A-Za-z][ -]?\d[A-Za-z]\d$/.test(form.customerPostalCode)) {
      errors.customerPostalCode = 'Enter a valid Canadian postal code (e.g. K1A 0B1).'
    }
  }

  if (form.datePurchased) {
    const purchased = new Date(form.datePurchased)
    const today = new Date()
    today.setHours(23, 59, 59, 999)
    if (purchased > today) {
      errors.datePurchased = 'Purchase date cannot be in the future.'
    }
  }

  if (form.pricePaid && parseFloat(form.pricePaid) <= 0) {
    errors.pricePaid = 'Price paid must be greater than zero.'
  }

  return errors
}

export default function DoubleWarrantyClient({
  locations,
  registrations,
  companyId,
  userId,
}: {
  locations: LocationRow[]
  registrations: WarrantyRegistration[]
  companyId: string
  userId?: string
}) {
  const [selectedLocationId, setSelectedLocationId] = useState(locations[0]?.id ?? '')
  const [activeTab, setActiveTab] = useState<'register' | 'history'>('register')
  const [form, setForm] = useState(EMPTY_FORM)
  const [formErrors, setFormErrors] = useState<Record<string, string>>({})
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
      if (key === 'customerCountry') { next.customerState = '' }
      return next
    })
    if (formErrors[key]) setFormErrors((e) => { const n = { ...e }; delete n[key]; return n })
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const errors = validateForm(form)
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors)
      return
    }
    setFormErrors({})
    setFormStatus('submitting')
    startTransition(async () => {
      const result = await actionSubmitDoubleWarrantyRegistration(selectedLocationId, companyId, form, userId)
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
    setFormErrors({})
    setFormStatus('idle')
  }

  const PANEL = 'overflow-hidden rounded border border-[#d5d5d5] bg-white'
  const isCanada = form.customerCountry === 'Canada'
  const stateOptions = isCanada ? CA_PROVINCES : US_STATES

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
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded border border-[#FFC60B] bg-[#FFC60B]/5 p-4">
            <p className="font-semibold text-sm">{selectedLocation?.name}</p>
            <p className="text-xs text-muted-foreground mt-1">{selectedLocation?.address}</p>
            <p className="text-xs text-muted-foreground">{selectedLocation?.city}, {selectedLocation?.state} {selectedLocation?.postal_code}</p>
            <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#1E1E1E]">
              <CheckCircle2 size={12} className="text-[#FFC60B]" fill="currentColor" /> Selected
            </span>
          </div>
        </div>
      )}

      {/* Program resources */}
      <div className="flex items-center gap-5 text-sm">
        <a href="#" className="flex items-center gap-1 text-primary hover:underline">
          Value Proposition <ExternalLink size={12} />
        </a>
        <a href="#" className="flex items-center gap-1 text-primary hover:underline">
          Double Warranty Chart <ExternalLink size={12} /> <span className="text-muted-foreground text-xs">(PDF)</span>
        </a>
      </div>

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
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <SectionCard title="Consumer Information">
              <Field label="First Name" required>
                <input type="text" required className={INPUT} value={form.customerFirstName} onChange={(e) => setField('customerFirstName', e.target.value)} />
              </Field>
              <Field label="Last Name" required>
                <input type="text" required className={INPUT} value={form.customerLastName} onChange={(e) => setField('customerLastName', e.target.value)} />
              </Field>
              <div className="sm:col-span-2">
                <Field label="Email Address" required>
                  <input type="email" required className={INPUT} value={form.customerEmail} onChange={(e) => setField('customerEmail', e.target.value)} />
                </Field>
              </div>
              <Field label="Phone" required error={formErrors.customerPhone}>
                <input type="tel" required className={formErrors.customerPhone ? INPUT_ERROR : INPUT} value={form.customerPhone} onChange={(e) => setField('customerPhone', e.target.value)} />
              </Field>
              <Field label="Country" required>
                <select required className={INPUT} value={form.customerCountry} onChange={(e) => setField('customerCountry', e.target.value)}>
                  <option value="United States">United States</option>
                  <option value="Canada">Canada</option>
                  <option value="Mexico">Mexico</option>
                </select>
              </Field>
              <div className="sm:col-span-2">
                <Field label="Address Line 1" required>
                  <input type="text" required className={INPUT} value={form.customerAddress} onChange={(e) => setField('customerAddress', e.target.value)} />
                </Field>
              </div>
              <div className="sm:col-span-2">
                <Field label="Address Line 2">
                  <input type="text" className={INPUT} value={form.customerAddress2} onChange={(e) => setField('customerAddress2', e.target.value)} />
                </Field>
              </div>
              <Field label="City" required>
                <input type="text" required className={INPUT} value={form.customerCity} onChange={(e) => setField('customerCity', e.target.value)} />
              </Field>
              <Field label={isCanada ? 'Province' : 'State'} required>
                <select required className={INPUT} value={form.customerState} onChange={(e) => setField('customerState', e.target.value)}>
                  <option value="">—</option>
                  {stateOptions.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </Field>
              <Field label="ZIP / Postal Code" required error={formErrors.customerPostalCode}>
                <input type="text" required className={formErrors.customerPostalCode ? INPUT_ERROR : INPUT} value={form.customerPostalCode} onChange={(e) => setField('customerPostalCode', e.target.value)} />
              </Field>
            </SectionCard>

            <SectionCard title="Product Purchased">
              <Field label="Product Brand" required>
                <select required className={INPUT} value={form.productBrand} onChange={(e) => setField('productBrand', e.target.value)}>
                  <option value="">—</option>
                  {WARRANTY_BRAND_OPTIONS.map((b) => <option key={b} value={b}>{b}</option>)}
                </select>
              </Field>
              <Field label="Product Line" required>
                <select required disabled={!form.productBrand} className={INPUT} value={form.productLine} onChange={(e) => setField('productLine', e.target.value)}>
                  <option value="">{form.productBrand ? 'Select line' : 'Select brand first'}</option>
                  {(WARRANTY_BRANDS[form.productBrand] ?? []).map((l) => <option key={l} value={l}>{l}</option>)}
                </select>
              </Field>
              <Field label="Date Purchased" required error={formErrors.datePurchased}>
                <input type="date" required className={formErrors.datePurchased ? INPUT_ERROR : INPUT} value={form.datePurchased} onChange={(e) => setField('datePurchased', e.target.value)} />
              </Field>
              <Field label="Price Paid" required error={formErrors.pricePaid}>
                <input type="number" required min="0.01" step="0.01" className={formErrors.pricePaid ? INPUT_ERROR : INPUT} placeholder="0.00" value={form.pricePaid} onChange={(e) => setField('pricePaid', e.target.value)} />
              </Field>
              <div className="sm:col-span-2">
                <Field label="LOT Code / Serial #" hint="Found on the product, box label, or receipt. Contact customer service if you need assistance.">
                  <input type="text" className={INPUT} value={form.lotCode} onChange={(e) => setField('lotCode', e.target.value)} />
                </Field>
              </div>
            </SectionCard>

            <SectionCard title="Vehicle Information">
              <Field label="Year" required>
                <select required className={INPUT} value={form.vehicleYear} onChange={(e) => setField('vehicleYear', e.target.value)}>
                  <option value="">—</option>
                  {VEHICLE_YEARS.map((y) => <option key={y} value={String(y)}>{y}</option>)}
                </select>
              </Field>
              <Field label="Make" required>
                <select required disabled={!form.vehicleYear} className={INPUT} value={form.vehicleMake} onChange={(e) => setField('vehicleMake', e.target.value)}>
                  <option value="">{form.vehicleYear ? '—' : 'Select year first'}</option>
                  {VEHICLE_MAKE_OPTIONS.map((m) => <option key={m} value={m}>{m}</option>)}
                </select>
              </Field>
              <Field label="Model" required>
                <select required disabled={!form.vehicleMake} className={INPUT} value={form.vehicleModel} onChange={(e) => setField('vehicleModel', e.target.value)}>
                  <option value="">{form.vehicleMake ? '—' : 'Select make first'}</option>
                  {(VEHICLE_MAKES_MODELS[form.vehicleMake] ?? []).map((m) => <option key={m} value={m}>{m}</option>)}
                </select>
              </Field>
            </SectionCard>

            <div>
              <button
                type="submit"
                disabled={formStatus === 'submitting' || isPending}
                className="rounded bg-[#FFC60B] px-6 py-2.5 text-sm font-semibold text-[#1E1E1E] hover:bg-[#e6b200] disabled:opacity-60"
              >
                {formStatus === 'submitting' ? 'Submitting…' : 'Submit Registration'}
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
