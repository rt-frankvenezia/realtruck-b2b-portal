import type { Database } from '@/lib/database.types'

type BadgeVariant = 'default' | 'success' | 'secondary' | 'destructive' | 'outline' | 'info'

export const DEALER_STATUS_LABEL: Record<Database['public']['Enums']['dealer_operational_status'], string> = {
  requested: 'Requested',
  scheduling_proposed: 'Scheduling Proposed',
  customer_requested_change: 'Customer Requested Change',
  scheduled: 'Scheduled',
  cap_in_transit: 'Cap In Transit',
  cap_delivered: 'Cap Delivered',
  in_progress: 'In Progress',
  completed: 'Completed',
  cancelled: 'Cancelled',
}

export const DEALER_STATUS_VARIANT: Record<Database['public']['Enums']['dealer_operational_status'], BadgeVariant> = {
  requested: 'outline',
  scheduling_proposed: 'secondary',
  customer_requested_change: 'secondary',
  scheduled: 'secondary',
  cap_in_transit: 'secondary',
  cap_delivered: 'secondary',
  in_progress: 'secondary',
  completed: 'success',
  cancelled: 'destructive',
}

export const QUOTE_STATUS_LABEL: Record<string, string> = {
  new: 'New',
  working: 'Working',
  quote_sent: 'Quote Sent',
  customer_approved: 'Customer Approved',
  closed_lost: 'Closed Lost',
  dismissed: 'Dismissed',
  // legacy — kept for any existing data that hasn't been migrated
  closed_won: 'Customer Approved',
  spam: 'Dismissed',
  invalid: 'Dismissed',
  test: 'Dismissed',
}

export const QUOTE_STATUS_VARIANT: Record<string, BadgeVariant> = {
  new: 'info',
  working: 'secondary',
  quote_sent: 'secondary',
  customer_approved: 'success',
  closed_lost: 'destructive',
  dismissed: 'outline',
  closed_won: 'success',
  spam: 'outline',
  invalid: 'outline',
  test: 'outline',
}

export const PARTS_STATUS_LABEL: Record<string, string> = {
  not_ordered: 'Not Ordered',
  in_checkout: 'In Checkout',
  ordered: 'Ordered',
  parts_arranged: 'Parts Arranged',
}

export const PARTS_STATUS_VARIANT: Record<string, BadgeVariant> = {
  not_ordered: 'outline',
  in_checkout: 'secondary',
  ordered: 'success',
  parts_arranged: 'success',
}

export const PAYOUT_STATUS_LABEL: Record<Database['public']['Enums']['payout_status'], string> = {
  pending: 'Pending',
  processing: 'Processing',
  paid: 'Paid',
  failed: 'Failed',
  cancelled: 'Cancelled',
}

export const PAYOUT_STATUS_VARIANT: Record<Database['public']['Enums']['payout_status'], BadgeVariant> = {
  pending: 'outline',
  processing: 'secondary',
  paid: 'success',
  failed: 'destructive',
  cancelled: 'destructive',
}

export const CONFIRMATION_STATUS_LABEL: Record<Database['public']['Enums']['confirmation_status'], string> = {
  pending: 'Awaiting Confirmation',
  confirmed: 'Confirmed',
  issue_reported: 'Issue Reported',
}

export const PHOTO_CATEGORY_LABEL: Record<Database['public']['Enums']['photo_category'], string> = {
  full_vehicle: 'Full Vehicle with Installed Cap',
  rear_view: 'Rear View (Door Alignment)',
  side_profile: 'Side Profile',
  front_clamp: 'Front Clamp/Attachment Zone',
  wiring: 'Wiring/Electrical Connection',
  accessories: 'Installed Accessories',
}

export const CHECKLIST_ITEM_LABEL: Record<Database['public']['Enums']['checklist_item_key'], string> = {
  correct_cap_model: 'Correct cap model installed',
  options_installed: 'All selected options/accessories installed',
  mechanical_tested: 'All mechanical components tested',
  electrical_tested: 'Electrical components tested (if applicable)',
  no_leaks_or_fitment_issues: 'No leaks or fitment issues',
  customer_inspected: 'Customer inspected installation',
  warranty_instructions_provided: 'Provided warranty and care instructions',
  answered_questions: 'Answered all customer questions',
}

export const ISSUE_TYPE_LABEL: Record<Database['public']['Enums']['issue_type'], string> = {
  poor_fitment: 'Poor Fitment',
  damage: 'Damage',
  missing_accessory: 'Missing Accessory',
  electrical: 'Electrical Issue',
  wrong_cap_or_options: 'Wrong Cap or Wrong Options',
  other: 'Other',
}

export const COMPANY_STATUS_LABEL: Record<Database['public']['Enums']['company_status'], string> = {
  active: 'Active',
  suspended: 'Suspended',
  closed: 'Closed',
  pending_provisioning: 'Pending Provisioning',
}

export const COMPANY_STATUS_VARIANT: Record<Database['public']['Enums']['company_status'], BadgeVariant> = {
  active: 'success',
  suspended: 'destructive',
  closed: 'destructive',
  pending_provisioning: 'outline',
}

export const LOCATION_STATUS_LABEL: Record<Database['public']['Enums']['location_status'], string> = {
  pending_approval: 'Pending Approval',
  active: 'Active',
  suspended: 'Suspended',
  closed: 'Closed',
}

export const LOCATION_STATUS_VARIANT: Record<Database['public']['Enums']['location_status'], BadgeVariant> = {
  pending_approval: 'outline',
  active: 'success',
  suspended: 'destructive',
  closed: 'destructive',
}

export const ROLE_PERMISSIONS: Record<Database['public']['Enums']['user_role'], { title: string; description: string }[]> = {
  realtruck_admin: [
    { title: 'Full Platform Access', description: 'Manage every dealer company, location, user, quote, and installation across the network.' },
  ],
  dealer_admin: [
    { title: 'Company Management', description: "Manage your dealership's locations, billing, and users." },
    { title: 'Quote Management', description: 'Access and respond to quotes across all of your locations.' },
    { title: 'Installation Management', description: 'Track, verify, and manage payouts for installations at any of your locations.' },
  ],
  location_admin: [
    { title: 'Location Management', description: 'Manage users assigned to your location.' },
    { title: 'Quote Management', description: 'Access and respond to quotes for your assigned location.' },
    { title: 'Installation Management', description: 'Track and verify installations at your assigned location.' },
  ],
  staff: [
    { title: 'Quote Management', description: 'Access and respond to quotes for your assigned location.' },
    { title: 'Installation Management', description: 'Track and verify installations at your assigned location.' },
  ],
  customer: [{ title: 'Order Tracking', description: 'View your own orders and confirm installation completion.' }],
  sales_manager: [
    { title: 'Dealer Management', description: 'Manage assigned dealers: locations, users, and Double Warranty.' },
  ],
  sales_director: [
    { title: 'Dealer Management', description: 'Manage assigned dealers: locations, users, and Double Warranty.' },
  ],
}

export const USER_ROLE_LABEL: Record<Database['public']['Enums']['user_role'], string> = {
  realtruck_admin: 'RealTruck Admin',
  dealer_admin: 'Dealer Admin',
  location_admin: 'Location Admin',
  staff: 'Staff',
  customer: 'Customer',
  sales_manager: 'Sales Manager',
  sales_director: 'Sales Director',
}

export const USER_STATUS_LABEL: Record<Database['public']['Enums']['user_status'], string> = {
  invited: 'Invited',
  active: 'Active',
  disabled: 'Disabled',
}

export const USER_STATUS_VARIANT: Record<Database['public']['Enums']['user_status'], BadgeVariant> = {
  invited: 'outline',
  active: 'success',
  disabled: 'destructive',
}

export const CUSTOMER_FACING_STATUS_LABEL: Record<Database['public']['Enums']['customer_facing_status'], string> = {
  order_received: 'Order Received',
  shipped_to_dealer: 'Shipped to Dealer',
  arrived_at_dealer: 'Arrived at Dealer',
  schedule_installation: 'Schedule Installation',
  installation_scheduled: 'Installation Scheduled',
  installed: 'Installed',
  unavailable: 'Unavailable',
}

export const CUSTOMER_FACING_STATUS_VARIANT: Record<Database['public']['Enums']['customer_facing_status'], BadgeVariant> = {
  order_received: 'outline',
  shipped_to_dealer: 'secondary',
  arrived_at_dealer: 'secondary',
  schedule_installation: 'secondary',
  installation_scheduled: 'secondary',
  installed: 'success',
  unavailable: 'destructive',
}

export const PRICING_GROUP_STATUS_LABEL: Record<Database['public']['Enums']['pricing_group_status'], string> = {
  active: 'Active',
  inactive: 'Inactive',
}

export const PRICING_GROUP_STATUS_VARIANT: Record<Database['public']['Enums']['pricing_group_status'], BadgeVariant> = {
  active: 'success',
  inactive: 'outline',
}

export const PRICING_TARGET_TYPE_LABEL: Record<Database['public']['Enums']['pricing_target_type'], string> = {
  brand: 'Brand',
  category: 'Category',
  'product-line': 'Product Line',
}

export const PRODUCT_ORDER_STATUS_LABEL: Record<Database['public']['Enums']['product_order_status'], string> = {
  processing: 'Processing',
  in_transit: 'In Transit',
  delivered: 'Delivered',
  pending_credit_review: 'Pending Credit Review',
}

export const CATALOG_INVENTORY_STATUS_LABEL: Record<Database['public']['Enums']['catalog_inventory_status'], string> = {
  in_stock: 'In Stock',
  limited_stock: 'Limited Stock',
  backorder: 'Backordered',
  discontinued: 'Discontinued',
}

export const CATALOG_INVENTORY_STATUS_VARIANT: Record<Database['public']['Enums']['catalog_inventory_status'], BadgeVariant> = {
  in_stock: 'success',
  limited_stock: 'outline',
  backorder: 'destructive',
  discontinued: 'secondary',
}

export const CREDIT_APPLICATION_STATUS_LABEL: Record<Database['public']['Enums']['credit_application_status'], string> = {
  draft: 'Draft',
  submitted: 'Submitted',
  under_review: 'Under Review',
  additional_information_required: 'Additional Information Required',
  approved_setup_pending: 'Approved — Setup in Progress',
  active: 'Active',
  declined: 'Declined',
  withdrawn: 'Withdrawn',
}

export const CREDIT_APPLICATION_STATUS_VARIANT: Record<Database['public']['Enums']['credit_application_status'], BadgeVariant> = {
  draft: 'secondary',
  submitted: 'outline',
  under_review: 'outline',
  additional_information_required: 'destructive',
  approved_setup_pending: 'outline',
  active: 'success',
  declined: 'destructive',
  withdrawn: 'secondary',
}

export const CREDIT_DOCUMENT_STATUS_LABEL: Record<Database['public']['Enums']['credit_document_status'], string> = {
  uploading: 'Uploading',
  uploaded: 'Uploaded',
  failed: 'Failed',
  rejected: 'Rejected',
  replacement_required: 'Replacement Required',
}

export const CREDIT_DOCUMENT_STATUS_VARIANT: Record<Database['public']['Enums']['credit_document_status'], BadgeVariant> = {
  uploading: 'outline',
  uploaded: 'success',
  failed: 'destructive',
  rejected: 'destructive',
  replacement_required: 'destructive',
}

export const PAYMENT_TERMS_LABEL: Record<Database['public']['Enums']['payment_terms_code'], string> = {
  net_15: 'Net 15',
  net_30: 'Net 30',
  net_45: 'Net 45',
  net_60: 'Net 60',
}

export const INVOICE_STATUS_LABEL: Record<Database['public']['Enums']['invoice_status'], string> = {
  open: 'Open',
  past_due: 'Past Due',
  payment_processing: 'Payment Processing',
  paid: 'Paid',
  disputed: 'Disputed',
  void: 'Void',
}

export const INVOICE_STATUS_VARIANT: Record<Database['public']['Enums']['invoice_status'], BadgeVariant> = {
  open: 'outline',
  past_due: 'destructive',
  payment_processing: 'outline',
  paid: 'success',
  disputed: 'destructive',
  void: 'secondary',
}

export const STATEMENT_STATUS_LABEL: Record<Database['public']['Enums']['statement_status'], string> = {
  generating: 'Generating',
  ready: 'Ready',
  failed: 'Failed',
}

export const STATEMENT_STATUS_VARIANT: Record<Database['public']['Enums']['statement_status'], BadgeVariant> = {
  generating: 'outline',
  ready: 'success',
  failed: 'destructive',
}

export const CREDIT_HOLD_STATUS_LABEL: Record<Database['public']['Enums']['credit_hold_status'], string> = {
  none: 'None',
  past_due: 'Past Due',
  manual_review: 'Manual Review',
  suspended: 'Suspended',
  other: 'Other',
}

export const PAYMENT_STATUS_LABEL: Record<Database['public']['Enums']['payment_status'], string> = {
  submitted: 'Submitted',
  processing: 'Processing',
  settled: 'Settled',
  applied: 'Applied',
  failed: 'Failed',
  returned: 'Returned',
  cancelled: 'Cancelled',
}

export const PAYMENT_STATUS_VARIANT: Record<Database['public']['Enums']['payment_status'], BadgeVariant> = {
  submitted: 'outline',
  processing: 'outline',
  settled: 'outline',
  applied: 'success',
  failed: 'destructive',
  returned: 'destructive',
  cancelled: 'secondary',
}

export const PAYMENT_STATUS_MESSAGE: Record<Database['public']['Enums']['payment_status'], string> = {
  submitted: 'Payment request received.',
  processing: 'ACH is still processing.',
  settled: 'Funds have settled but may not yet be applied to invoices.',
  applied: 'Payment has been applied to the selected invoices.',
  failed: 'Payment could not be processed.',
  returned: 'A previously submitted payment was returned.',
  cancelled: 'Payment was cancelled before completion.',
}

export const BANK_VERIFICATION_STATUS_LABEL: Record<Database['public']['Enums']['bank_verification_status'], string> = {
  pending: 'Pending Verification',
  verified: 'Verified',
  failed: 'Verification Failed',
  deactivated: 'Deactivated',
}

export const BANK_VERIFICATION_STATUS_VARIANT: Record<Database['public']['Enums']['bank_verification_status'], BadgeVariant> = {
  pending: 'outline',
  verified: 'success',
  failed: 'destructive',
  deactivated: 'secondary',
}

export function formatCurrency(amount: number | string | null): string {
  if (amount === null) return '—'
  const n = typeof amount === 'string' ? parseFloat(amount) : amount
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n)
}

export function formatDate(value: string | null): string {
  if (!value) return '—'
  return new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}
