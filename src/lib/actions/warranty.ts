'use server'

import { revalidatePath } from 'next/cache'
import { FIXTURE_MAP } from '@/lib/mock/client'

export type WarrantyRegistrationInput = {
  customerFirstName: string
  customerLastName: string
  customerEmail: string
  customerPhone: string
  customerAddress: string
  customerAddress2: string
  customerCity: string
  customerState: string
  customerPostalCode: string
  customerCountry: string
  productBrand: string
  productLine: string
  lotCode: string
  datePurchased: string
  pricePaid: string
  vehicleYear: string
  vehicleMake: string
  vehicleModel: string
}

export async function actionSubmitDoubleWarrantyRegistration(
  locationId: string,
  companyId: string,
  data: WarrantyRegistrationInput,
  submittedByUserId?: string,
): Promise<{ ok: boolean; submissionNumber?: number; error?: string }> {
  try {
    const arr = FIXTURE_MAP['warranty_registrations']
    const maxNum = arr.reduce((max: number, r: any) => Math.max(max, r.submission_number ?? 0), 1960000)
    const submissionNumber = maxNum + 1
    const id = `dw${Date.now()}-${Math.random().toString(36).slice(2, 8)}`

    arr.push({
      id,
      submission_number: submissionNumber,
      location_id: locationId,
      company_id: companyId,
      submitted_at: new Date().toISOString(),
      customer_first_name: data.customerFirstName,
      customer_last_name: data.customerLastName,
      customer_email: data.customerEmail,
      customer_phone: data.customerPhone,
      customer_address: data.customerAddress,
      customer_address2: data.customerAddress2,
      customer_city: data.customerCity,
      customer_state: data.customerState,
      customer_postal_code: data.customerPostalCode,
      customer_country: data.customerCountry,
      product_brand: data.productBrand,
      product_line: data.productLine,
      lot_code: data.lotCode,
      date_purchased: data.datePurchased,
      price_paid: parseFloat(data.pricePaid) || 0,
      vehicle_year: parseInt(data.vehicleYear) || 0,
      vehicle_make: data.vehicleMake,
      vehicle_model: data.vehicleModel,
      submitted_by_user_id: submittedByUserId ?? null,
      legacy_registration_id: null,
    })

    revalidatePath('/dealer/warranties')
    return { ok: true, submissionNumber }
  } catch {
    return { ok: false, error: 'Failed to submit registration.' }
  }
}
