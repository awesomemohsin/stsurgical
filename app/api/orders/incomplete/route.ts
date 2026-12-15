import { NextResponse } from 'next/server'
import { DELIVERY_CHARGES, getComboDiscount, hasFreeDelivery, products } from '@/lib/products'
import { isValidBdPhone, normalizeBdPhone } from '@/lib/utils'

export const runtime = 'nodejs'

const MAX_BODY_BYTES = 8_000
const cleanText = (value: unknown, maxLength: number) =>
  typeof value === 'string' ? value.trim().slice(0, maxLength) : ''

export async function POST(request: Request) {
  const appsScriptUrl = process.env.GOOGLE_APPS_SCRIPT_URL
  if (!appsScriptUrl) {
    return NextResponse.json({ ok: true, skipped: true }, { status: 200 })
  }

  let body: Record<string, unknown>
  try {
    const text = await request.text()
    if (Buffer.byteLength(text, 'utf8') > MAX_BODY_BYTES) {
      return NextResponse.json({ ok: false }, { status: 413 })
    }
    body = JSON.parse(text) as Record<string, unknown>
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 })
  }

  const rawPhone = cleanText(body.phone, 24)
  if (!isValidBdPhone(rawPhone)) {
    return NextResponse.json({ ok: false }, { status: 400 })
  }

  const normalizedPhone = normalizeBdPhone(rawPhone)
  const customerName = cleanText(body.name, 100) || 'নাম দেওয়া হয়নি'
  const fullAddress = cleanText(body.address, 500) || 'ঠিকানা দেওয়া হয়নি'
  const rawArea = cleanText(body.area, 30)
  const location =
    rawArea === 'insideDhaka'
      ? 'Inside Dhaka'
      : rawArea === 'outsideDhaka'
        ? 'Outside Dhaka'
        : 'Not Selected'

  const rawItems = Array.isArray(body.items) ? body.items : []
  const validItems = rawItems
    .map((item) => {
      if (!item || typeof item !== 'object') return null
      const line = item as Record<string, unknown>
      const prod = products.find((p) => p.id === line.productId)
      if (!prod) return null
      const qty = Math.max(1, Math.min(10, Number(line.quantity) || 1))
      const variant = cleanText(line.variant, 60)
      return { product: prod, variant, quantity: qty }
    })
    .filter((v): v is NonNullable<typeof v> => v !== null)

  const rawSubtotal = validItems.reduce((sum, l) => sum + l.product.price * l.quantity, 0)
  const comboDiscount = getComboDiscount(validItems.map((l) => ({ productId: l.product.id, quantity: l.quantity })))
  const subtotal = rawSubtotal - comboDiscount
  const isFree = hasFreeDelivery(validItems.map((l) => ({ productId: l.product.id })))
  const deliveryCharge =
    subtotal > 0 && !isFree
      ? rawArea === 'insideDhaka'
        ? DELIVERY_CHARGES.insideDhaka
        : rawArea === 'outsideDhaka'
          ? DELIVERY_CHARGES.outsideDhaka
          : 0
      : 0

  const orderDetails =
    validItems
      .map(({ product, variant, quantity }) => {
        const tag =
          variant && variant !== 'স্ট্যান্ডার্ড'
            ? ` [${product.variantType === 'size' ? `Size: ${variant}` : variant}]`
            : ''
        return `${product.shortName || product.name}${tag} (×${quantity})`
      })
      .join(', ') || 'কোনো পণ্য নির্বাচিত নেই'

  const now = new Date()
  const orderDate = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Dhaka',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(now)

  const leadId = cleanText(body.leadId, 24) || `INC-${crypto.randomUUID().slice(0, 6).toUpperCase()}`

  try {
    await fetch(appsScriptUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        orderNumber: leadId,
        orderDate,
        customerName,
        mobileNumber: normalizedPhone,
        fullAddress,
        location,
        itemPrice: subtotal,
        deliveryCharge,
        totalPrice: subtotal + deliveryCharge,
        orderDetails,
        orderStatus: 'Incomplete',
      }),
      redirect: 'follow',
      cache: 'no-store',
    })
  } catch {
    // Silent fail for background lead capture
  }

  return NextResponse.json({ ok: true, leadId }, { status: 200 })
}
