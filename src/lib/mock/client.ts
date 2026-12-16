import {
  PRODUCT_CATEGORIES,
  CATALOG_PRODUCTS,
  CATALOG_PRODUCT_INVENTORY,
  FULFILLMENT_LOCATIONS,
  SKU_FITMENT,
  COMPANIES,
  LOCATIONS,
  USERS,
  USER_LOCATIONS,
  CREDIT_ACCOUNTS,
  INVOICES,
  INVOICE_LINE_ITEMS,
  PAYMENTS,
  PAYMENT_ALLOCATIONS,
  BANK_ACCOUNTS,
  SAVED_PAYMENT_METHODS,
  SAVED_PAYMENT_METHOD_LOCATIONS,
  PRODUCT_ORDERS,
  PRODUCT_ORDER_ITEMS,
  QUOTES,
  QUOTE_LINE_ITEMS,
  INSTALLATIONS,
  RESOURCES,
  WARRANTY_REGISTRATIONS,
  STATEMENTS,
  CATALOGS,
  PRICING_GROUPS,
  PRICING_GROUP_BASE_TIERS,
  PRICING_RULES,
  PRICING_RULE_TIERS,
  RESTRICTION_GROUPS,
  RESTRICTION_RULES,
  AUDIT_LOG,
  CREDIT_APPLICATIONS,
  QUOTE_ACTIVITY,
  SALES_MANAGER_ASSIGNMENTS,
} from './fixtures'
import { DEMO_USERS } from './session'

// Persist fixture data across hot reloads by anchoring arrays on globalThis.
// On first load, shallow-copy each seed array so mutations don't touch fixtures.ts.
// On subsequent loads (hot reload), reuse the existing mutated arrays.
const _g = globalThis as any
if (!_g.__rtFixtureMap) {
  _g.__rtFixtureMap = {
    product_categories: [...PRODUCT_CATEGORIES],
    catalog_products: [...CATALOG_PRODUCTS],
    catalog_product_inventory: [...CATALOG_PRODUCT_INVENTORY],
    fulfillment_locations: [...FULFILLMENT_LOCATIONS],
    sku_fitment: [...SKU_FITMENT],
    companies: [...COMPANIES],
    locations: [...LOCATIONS],
    users: [...USERS],
    user_locations: [...USER_LOCATIONS],
    credit_accounts: [...CREDIT_ACCOUNTS],
    invoices: [...INVOICES],
    invoice_line_items: [...INVOICE_LINE_ITEMS],
    payments: [...PAYMENTS],
    payment_allocations: [...PAYMENT_ALLOCATIONS],
    bank_accounts: [...BANK_ACCOUNTS],
    saved_payment_methods: [...SAVED_PAYMENT_METHODS],
    saved_payment_method_locations: [...SAVED_PAYMENT_METHOD_LOCATIONS],
    product_orders: [...PRODUCT_ORDERS],
    product_order_items: [...PRODUCT_ORDER_ITEMS],
    quotes: [...QUOTES],
    quote_line_items: [...QUOTE_LINE_ITEMS],
    installations: [...INSTALLATIONS],
    resources: [...RESOURCES],
    warranty_registrations: [...WARRANTY_REGISTRATIONS],
    statements: [...STATEMENTS],
    catalogs: [...CATALOGS],
    pricing_groups: [...PRICING_GROUPS],
    pricing_group_base_tiers: [...PRICING_GROUP_BASE_TIERS],
    pricing_rules: [...PRICING_RULES],
    pricing_rule_tiers: [...PRICING_RULE_TIERS],
    restriction_groups: [...RESTRICTION_GROUPS],
    restriction_rules: [...RESTRICTION_RULES],
    audit_log: [...AUDIT_LOG],
    credit_applications: [...CREDIT_APPLICATIONS],
    quote_activity: [...QUOTE_ACTIVITY],
    sales_manager_assignments: [...SALES_MANAGER_ASSIGNMENTS],
  }
}
export const FIXTURE_MAP: Record<string, any[]> = _g.__rtFixtureMap

function randomUUID(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16)
  })
}

type Filter = { col: string; op: string; val: any }

class MockQueryBuilder {
  private table: string
  private filters: Filter[] = []
  private orderCol: string | null = null
  private orderAsc = true
  private limitN: number | null = null
  private isSingle = false
  private isMaybeSingle = false
  private isCountHead = false
  private insertData: any | null = null
  private updateData: any | null = null
  private isDelete = false
  private selectedCols: string | null = null

  constructor(table: string) {
    this.table = table
  }

  select(cols?: string, opts?: { count?: string; head?: boolean }) {
    this.selectedCols = cols ?? null
    if (opts?.count === 'exact' && opts?.head) {
      this.isCountHead = true
    }
    return this
  }

  eq(col: string, val: any) {
    this.filters.push({ col, op: 'eq', val })
    return this
  }

  neq(col: string, val: any) {
    this.filters.push({ col, op: 'neq', val })
    return this
  }

  in(col: string, vals: any[]) {
    this.filters.push({ col, op: 'in', val: vals })
    return this
  }

  not(col: string, op: string, val: any) {
    this.filters.push({ col, op: `not_${op}`, val })
    return this
  }

  is(col: string, val: any) {
    this.filters.push({ col, op: 'is', val })
    return this
  }

  ilike(col: string, pattern: string) {
    this.filters.push({ col, op: 'ilike', val: pattern })
    return this
  }

  gt(col: string, val: any) {
    this.filters.push({ col, op: 'gt', val })
    return this
  }

  gte(col: string, val: any) {
    this.filters.push({ col, op: 'gte', val })
    return this
  }

  lt(col: string, val: any) {
    this.filters.push({ col, op: 'lt', val })
    return this
  }

  lte(col: string, val: any) {
    this.filters.push({ col, op: 'lte', val })
    return this
  }

  order(col: string, opts?: { ascending?: boolean }) {
    this.orderCol = col
    this.orderAsc = opts?.ascending !== false
    return this
  }

  limit(n: number) {
    this.limitN = n
    return this
  }

  single() {
    this.isSingle = true
    return this
  }

  maybeSingle() {
    this.isMaybeSingle = true
    return this
  }

  insert(data: any) {
    this.insertData = data
    return this
  }

  update(data: any) {
    this.updateData = data
    return this
  }

  delete() {
    this.isDelete = true
    return this
  }

  upsert(data: any) {
    this.insertData = data
    return this
  }

  private applyFilters(rows: any[]): any[] {
    let result = [...rows]
    for (const f of this.filters) {
      result = result.filter((row) => {
        const v = row[f.col]
        switch (f.op) {
          case 'eq':
            return v === f.val
          case 'neq':
            return v !== f.val
          case 'in':
            return Array.isArray(f.val) && f.val.includes(v)
          case 'is':
            return f.val === null ? v === null || v === undefined : v === f.val
          case 'not_is':
            return f.val === null ? v !== null && v !== undefined : v !== f.val
          case 'ilike': {
            const pattern = (f.val as string).replace(/%/g, '.*').replace(/_/g, '.')
            return typeof v === 'string' && new RegExp(pattern, 'i').test(v)
          }
          case 'gt':
            return v > f.val
          case 'gte':
            return v >= f.val
          case 'lt':
            return v < f.val
          case 'lte':
            return v <= f.val
          default:
            return true
        }
      })
    }
    return result
  }

  private execute(): { data: any; error: any; count?: number } {
    if (this.isDelete) {
      const arr = FIXTURE_MAP[this.table]
      if (arr) {
        const toRemove = new Set(this.applyFilters(arr).map((r: any) => r.id))
        arr.splice(0, arr.length, ...arr.filter((r: any) => !toRemove.has(r.id)))
      }
      return { data: null, error: null }
    }

    if (this.insertData !== null) {
      const now = new Date().toISOString()
      const items = Array.isArray(this.insertData) ? this.insertData : [this.insertData]
      const withIds = items.map((item: any) => ({
        id: randomUUID(),
        created_at: now,
        updated_at: now,
        ...item,
      }))
      const arr = FIXTURE_MAP[this.table]
      if (arr) arr.push(...withIds)
      if (this.isSingle || this.isMaybeSingle) {
        return { data: withIds[0] ?? null, error: null }
      }
      return { data: withIds, error: null }
    }

    if (this.updateData !== null) {
      const arr = FIXTURE_MAP[this.table]
      if (arr) {
        const now = new Date().toISOString()
        const toUpdate = new Set(this.applyFilters(arr).map((r: any) => r.id))
        for (let i = 0; i < arr.length; i++) {
          if (toUpdate.has(arr[i].id)) {
            arr[i] = { ...arr[i], ...this.updateData, updated_at: now }
          }
        }
      }
      return { data: this.updateData, error: null }
    }

    const base = FIXTURE_MAP[this.table] ?? []
    // Back-fill LEER-integration fields on existing ARE quotes so callers always
    // get a complete shape without editing every individual fixture object.
    const normalizedBase = this.table === 'quotes'
      ? base.map((q: any) => ({
          brand: ['spam', 'invalid'].includes(q.status) ? null : 'ARE',
          configuration_method: ['spam', 'invalid'].includes(q.status) ? null : 'are-consumer',
          original_requested_product: null,
          configuration_snapshot: null,
          external_order_number: null,
          ordered_externally_at: null,
          ...q,
        }))
      : base
    let rows = this.applyFilters(normalizedBase)

    if (this.orderCol) {
      const col = this.orderCol
      const asc = this.orderAsc
      rows = [...rows].sort((a, b) => {
        const av = a[col]
        const bv = b[col]
        if (av === bv) return 0
        const less = av < bv ? -1 : 1
        return asc ? less : -less
      })
    }

    if (this.limitN !== null) {
      rows = rows.slice(0, this.limitN)
    }

    if (this.isCountHead) {
      return { data: null, error: null, count: rows.length }
    }

    if (this.isSingle) {
      const row = rows[0] ?? null
      return row
        ? { data: row, error: null }
        : { data: null, error: { message: 'No rows found', code: 'PGRST116' } }
    }

    if (this.isMaybeSingle) {
      return { data: rows[0] ?? null, error: null }
    }

    return { data: rows, error: null, count: rows.length }
  }

  then<TResult1 = any, TResult2 = never>(
    onfulfilled?: ((value: any) => TResult1 | PromiseLike<TResult1>) | null,
    onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | null
  ): Promise<TResult1 | TResult2> {
    return Promise.resolve(this.execute()).then(onfulfilled, onrejected)
  }

  catch<TResult = never>(
    onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | null
  ): Promise<any | TResult> {
    return Promise.resolve(this.execute()).catch(onrejected)
  }

  finally(onfinally?: (() => void) | null): Promise<any> {
    return Promise.resolve(this.execute()).finally(onfinally)
  }
}

export function createMockClient(userId?: string) {
  const resolvedUserId = userId ?? DEMO_USERS[0].id
  const demoUser = DEMO_USERS.find((u) => u.id === resolvedUserId) ?? DEMO_USERS[0]

  const client = {
    from(table: string) {
      return new MockQueryBuilder(table)
    },

    async rpc(name: string, params?: Record<string, any>) {
      switch (name) {
        case 'get_pricing_schedule': {
          const { p_pricing_group_id, p_brand, p_product_line } = params ?? {}
          if (!p_pricing_group_id) return { data: [], error: null }

          const baseTiers = PRICING_GROUP_BASE_TIERS
            .filter((t: any) => t.pricing_group_id === p_pricing_group_id)
            .sort((a: any, b: any) => a.min_quantity - b.min_quantity)

          // Check for a brand or product-line flat-discount override rule
          const groupRules = PRICING_RULES.filter(
            (r: any) => r.pricing_group_id === p_pricing_group_id && r.rule_type === 'flat_discount'
          )
          const override =
            (p_product_line && groupRules.find((r: any) => r.target_type === 'product-line' && r.target_label === p_product_line)) ||
            (p_brand && groupRules.find((r: any) => r.target_type === 'brand' && r.target_label === p_brand)) ||
            null

          const tiers = baseTiers.map((t: any) => ({
            min_quantity: t.min_quantity,
            discount_percent: override ? override.discount_percent : t.discount_percent,
          }))

          return { data: tiers, error: null }
        }

        case 'check_product_purchase_access': {
          const { p_restriction_group_id, p_brand, p_category, p_product_line } = params ?? {}
          if (!p_restriction_group_id) return { data: [{ access: 'allowed' }], error: null }
          const rg = RESTRICTION_GROUPS.find((g: any) => g.id === p_restriction_group_id)
          if (!rg) return { data: [{ access: 'allowed' }], error: null }
          const rules = RESTRICTION_RULES.filter((r: any) => r.restriction_group_id === p_restriction_group_id)
          const match =
            (p_product_line && rules.find((r: any) => r.target_type === 'product-line' && r.target_value === p_product_line)) ||
            (p_brand && rules.find((r: any) => r.target_type === 'brand' && r.target_value === p_brand)) ||
            (p_category && rules.find((r: any) => r.target_type === 'category' && r.target_value === p_category)) ||
            null
          return { data: [{ access: match ? match.access : rg.default_access }], error: null }
        }

        case 'validate_order_credit': {
          const isBigSky = demoUser.company_id === '11111111-1111-1111-1111-000000000001'
          if (isBigSky) {
            return {
              data: {
                outcome: 'approved',
                approved: true,
                order_total: params?.p_order_total ?? 0,
                available_credit: 65150,
                credit_limit: 75000,
                amount_over_limit: null,
                hold_reason: null,
                dealer_message: null,
                review_request_allowed: false,
              },
              error: null,
            }
          }
          return { data: { approved: false, available_credit: 0 }, error: null }
        }

        case 'validate_cart_restrictions':
          return { data: { valid: true, violations: [] }, error: null }

        case 'place_wholesale_order':
          return {
            data: {
              order_id: `demo-order-${Date.now()}`,
              order_number: 'RT-2026-DEMO',
            },
            error: null,
          }

        case 'transition_quote_status': {
          const { p_quote_id, p_new_status } = params ?? {}
          const arr = FIXTURE_MAP['quotes']
          if (arr && p_quote_id && p_new_status) {
            const idx = arr.findIndex((q: any) => q.id === p_quote_id)
            if (idx !== -1) arr[idx] = { ...arr[idx], status: p_new_status, updated_at: new Date().toISOString() }
          }
          return { data: { success: true }, error: null }
        }

        case 'send_quote': {
          const { p_quote_id } = params ?? {}
          const now = new Date().toISOString()
          const arr = FIXTURE_MAP['quotes']
          if (arr && p_quote_id) {
            const idx = arr.findIndex((q: any) => q.id === p_quote_id)
            if (idx !== -1) arr[idx] = { ...arr[idx], status: 'quote_sent', updated_at: now }
          }
          const actArr = FIXTURE_MAP['quote_activity']
          if (actArr && p_quote_id) {
            actArr.unshift({
              id: randomUUID(),
              quote_id: p_quote_id,
              type: 'status_change',
              message: 'Quote sent to customer',
              is_internal: false,
              actor_id: resolvedUserId,
              created_at: now,
              users: { name: demoUser.name },
            })
          }
          return { data: { success: true }, error: null }
        }

        case 'place_leer_fiberglass_order': {
          const { p_quote_id } = params ?? {}
          const now = new Date().toISOString()
          const orderNumber = `RT-${new Date().getFullYear()}-${8000 + Math.floor(Math.random() * 999)}`

          const quotesArr = FIXTURE_MAP['quotes']
          const quote = quotesArr?.find((q: any) => q.id === p_quote_id)

          if (quote && p_quote_id) {
            const lineItemsArr = FIXTURE_MAP['quote_line_items']
            const ordersArr = FIXTURE_MAP['product_orders']
            const orderItemsArr = FIXTURE_MAP['product_order_items']
            const orderId = randomUUID()

            const quoteLineItems = (lineItemsArr ?? []).filter((li: any) => li.quote_id === p_quote_id)
            const subtotal = quoteLineItems.reduce((sum: number, li: any) => sum + li.price * (li.quantity ?? 1), 0)
            const tax = Math.round(subtotal * (quote.tax_rate ?? 0.029) * 100) / 100
            const vehicle = [quote.vehicle_year, quote.vehicle_make, quote.vehicle_model].filter(Boolean).join(' ')

            if (ordersArr) {
              ordersArr.unshift({
                id: orderId,
                order_number: orderNumber,
                company_id: quote.company_id,
                location_id: quote.location_id,
                status: 'processing',
                po_number: null,
                payment_method: 'Net 30 Terms',
                tracking_number: null,
                order_date: now.split('T')[0],
                estimated_delivery_date: null,
                ordered_by_name: demoUser.name,
                ordered_by_email: demoUser.email ?? '',
                customer_name: quote.customer_name,
                customer_email: quote.customer_email,
                customer_phone: quote.customer_phone,
                customer_vehicle: vehicle,
                shipping_address: null,
                shipping_city: null,
                shipping_state: null,
                shipping_postal_code: null,
                shipping_country: 'US',
                subtotal,
                tax,
                total: subtotal + tax,
                terms_credit_account_id: null,
                created_at: now,
              })
            }

            if (orderItemsArr) {
              for (const li of quoteLineItems) {
                orderItemsArr.push({
                  id: randomUUID(),
                  product_order_id: orderId,
                  product_name: li.description,
                  sku: li.sku ?? '',
                  quantity: li.quantity ?? 1,
                  price: li.price,
                  total: li.price * (li.quantity ?? 1),
                })
              }
            }

            // Transition quote to converted
            const quoteIdx = quotesArr.findIndex((q: any) => q.id === p_quote_id)
            if (quoteIdx !== -1) {
              quotesArr[quoteIdx] = { ...quotesArr[quoteIdx], status: 'closed_won', updated_at: now }
            }

            // Activity entry
            const actArr = FIXTURE_MAP['quote_activity']
            if (actArr) {
              actArr.unshift({
                id: randomUUID(),
                quote_id: p_quote_id,
                type: 'status_change',
                message: `Wholesale order placed: ${orderNumber}`,
                is_internal: false,
                actor_id: resolvedUserId,
                created_at: now,
                users: { name: demoUser.name },
              })
            }
          }

          return { data: { order_number: orderNumber }, error: null }
        }

        case 'add_quote_note': {
          const { p_quote_id, p_message, p_is_internal } = params ?? {}
          const arr = FIXTURE_MAP['quote_activity']
          if (arr && p_quote_id && p_message) {
            arr.unshift({
              id: randomUUID(),
              quote_id: p_quote_id,
              type: 'note',
              message: p_message,
              is_internal: p_is_internal ?? false,
              actor_id: resolvedUserId,
              created_at: new Date().toISOString(),
              users: { name: demoUser.name },
            })
          }
          return { data: { success: true }, error: null }
        }

        case 'admin_dealer_health':
          return {
            data: [
              {
                company_id: '11111111-1111-1111-1111-000000000001',
                company_name: 'Big Sky Truck Outfitters',
                health_tier: 'needs_attention',
                open_quotes: 3,
                aged_quotes: 1,
                sla_compliance_pct: 82,
                active_user_count: 3,
                total_user_count: 3,
                flags: ['sla_breach_warning'],
              },
              {
                company_id: '11111111-1111-1111-1111-000000000002',
                company_name: 'Lone Star Cap & Bed',
                health_tier: 'healthy',
                open_quotes: 1,
                aged_quotes: 0,
                sla_compliance_pct: 96,
                active_user_count: 1,
                total_user_count: 1,
                flags: [],
              },
              {
                company_id: '11111111-1111-1111-1111-000000000003',
                company_name: 'Cascade Truck Accessories',
                health_tier: 'inactive',
                open_quotes: 0,
                aged_quotes: 0,
                sla_compliance_pct: 0,
                active_user_count: 0,
                total_user_count: 0,
                flags: ['no_active_users'],
              },
            ],
            error: null,
          }

        case 'installation_kpi_metrics':
          return {
            data: [
              {
                installs_this_month: 3,
                revenue_this_month: 2400,
                avg_days_to_complete: 8,
                pending_payouts: 1,
              },
            ],
            error: null,
          }

        case 'installation_verification_status':
          return {
            data: { can_submit: true, missing_checklist: [], missing_photos: [] },
            error: null,
          }

        case 'get_customer_facing_status':
          return { data: 'installation_scheduled', error: null }

        default:
          return { data: { success: true }, error: null }
      }
    },

    auth: {
      async getUser() {
        return {
          data: { user: { id: resolvedUserId, email: demoUser.email } },
          error: null,
        }
      },

      async signInWithPassword({ email }: { email: string; password?: string }) {
        const match = DEMO_USERS.find((u) => u.email === email)
        if (!match) {
          return { data: null, error: { message: 'Invalid credentials' } }
        }
        return { data: { user: { id: match.id } }, error: null }
      },

      async signOut() {
        return { error: null }
      },
    },

    storage: {
      from(_bucket: string) {
        return {
          async upload(_path: string, _file: any) {
            return { data: { path: 'demo-path' }, error: null }
          },
          async createSignedUrl(_path: string, _expiry?: number) {
            return { data: { signedUrl: 'https://picsum.photos/400/300' }, error: null }
          },
          async remove(_paths: string[]) {
            return { data: null, error: null }
          },
          async list(_prefix?: string) {
            return { data: [], error: null }
          },
        }
      },
    },
  }

  return client
}
