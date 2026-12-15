import { createSign } from 'node:crypto'
import { NextResponse } from 'next/server'
import { DELIVERY_CHARGES, getComboDiscount, hasFreeDelivery, products } from '@/lib/products'
import { isValidBdPhone, normalizeBdPhone } from '@/lib/utils'

export const runtime = 'nodejs'

const MAX_BODY_BYTES = 16_000
const ORDER_ID_PATTERN = /^ST-[A-F0-9]{8}$/
const cleanText = (value: unknown, maxLength: number) => typeof value === 'string' ? value.trim().slice(0, maxLength) : ''

function encodeBase64Url(value: string | Buffer) {
  return Buffer.from(value).toString('base64url')
}

async function getGoogleAccessToken(email: string, privateKey: string) {
  const now = Math.floor(Date.now() / 1000)
  const encodedHeader = encodeBase64Url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }))
  const encodedClaims = encodeBase64Url(JSON.stringify({
    iss: email,
    scope: 'https://www.googleapis.com/auth/spreadsheets',
    aud: 'https://oauth2.googleapis.com/token',
    iat: now,
    exp: now + 3600,
  }))
  const unsignedToken = `${encodedHeader}.${encodedClaims}`
  const signer = createSign('RSA-SHA256')
  signer.update(unsignedToken)
  const signature = signer.sign(privateKey.replace(/\\n/g, '\n'))
  const assertion = `${unsignedToken}.${encodeBase64Url(signature)}`
  const response = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion }),
    cache: 'no-store',
  })
  if (!response.ok) throw new Error('GOOGLE_AUTH_FAILED')
  const tokenData = await response.json() as { access_token?: string }
  if (!tokenData.access_token) throw new Error('GOOGLE_AUTH_FAILED')
  return tokenData.access_token
}

function getConfiguredOrder(body: unknown, idempotencyKey: string) {
  if (!body || typeof body !== 'object') return null
  const data = body as Record<string, unknown>
  if (data.orderId !== idempotencyKey || !ORDER_ID_PATTERN.test(idempotencyKey)) return null
  const rawCustomer = data.customer && typeof data.customer === 'object' ? data.customer as Record<string, unknown> : {}
  const rawPhone = cleanText(rawCustomer.phone, 24)
  if (!isValidBdPhone(rawPhone)) return null

  const customer = {
    name: cleanText(rawCustomer.name, 100),
    phone: normalizeBdPhone(rawPhone),
    address: cleanText(rawCustomer.address, 500),
    area: rawCustomer.area === 'ঢাকার ভেতরে' ? 'insideDhaka' : rawCustomer.area === 'ঢাকার বাইরে' ? 'outsideDhaka' : '',
  }
  if (customer.name.length < 2 || customer.address.length < 8 || !customer.area) return null
  if (!Array.isArray(data.items) || data.items.length < 1 || data.items.length > products.length) return null

  const seen = new Set<string>()
  const items = []
  for (const rawLine of data.items) {
    if (!rawLine || typeof rawLine !== 'object') return null
    const line = rawLine as Record<string, unknown>
    const product = products.find((item) => item.id === line.productId)
    const quantity = Number(line.quantity)
    const variant = cleanText(line.variant, 80)
    if (!product || product.enabled === false || seen.has(product.id) || !Number.isInteger(quantity) || quantity < 1 || quantity > 10 || !(product.variants ?? ['স্ট্যান্ডার্ড']).includes(variant)) return null
    seen.add(product.id)
    items.push({ product, variant, quantity })
  }

  const rawSubtotal = items.reduce((sum, line) => sum + line.product.price * line.quantity, 0)
  const comboDiscount = getComboDiscount(items.map((line) => ({ productId: line.product.id, quantity: line.quantity })))
  const subtotal = rawSubtotal - comboDiscount
  const isFreeDelivery = hasFreeDelivery(items.map((line) => ({ productId: line.product.id })))
  const deliveryCharge = isFreeDelivery
    ? 0
    : customer.area === 'insideDhaka'
      ? DELIVERY_CHARGES.insideDhaka
      : DELIVERY_CHARGES.outsideDhaka
  return {
    customer,
    items,
    subtotal,
    comboDiscount,
    deliveryCharge,
    total: subtotal + deliveryCharge,
  }
}

export async function POST(request: Request) {
  const idempotencyKey = request.headers.get('Idempotency-Key') ?? ''
  const declaredLength = Number(request.headers.get('content-length') ?? 0)
  if (declaredLength > MAX_BODY_BYTES) return NextResponse.json({ error: 'অনুরোধটি গ্রহণ করা যায়নি।' }, { status: 413 })
  if (!idempotencyKey || !ORDER_ID_PATTERN.test(idempotencyKey)) return NextResponse.json({ error: 'অর্ডারের অনুরোধটি সঠিক নয়। আবার চেষ্টা করুন।' }, { status: 400 })

  let body: unknown
  try {
    const text = await request.text()
    if (Buffer.byteLength(text, 'utf8') > MAX_BODY_BYTES) return NextResponse.json({ error: 'অনুরোধটি গ্রহণ করা যায়নি।' }, { status: 413 })
    body = JSON.parse(text)
  } catch {
    return NextResponse.json({ error: 'অনুরোধের তথ্য পড়া যায়নি।' }, { status: 400 })
  }

  const order = getConfiguredOrder(body, idempotencyKey)
  if (!order) return NextResponse.json({ error: 'অর্ডারের তথ্য যাচাই করা যায়নি। তথ্যগুলো দেখে আবার চেষ্টা করুন।' }, { status: 400 })

  const appsScriptUrl = process.env.GOOGLE_APPS_SCRIPT_URL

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

  const baseOrderDetails = order.items
    .map(({ product, variant, quantity }) => {
      const variantTag =
        variant && variant !== 'স্ট্যান্ডার্ড'
          ? ` [${product.variantType === 'size' ? `Size: ${variant}` : variant}]`
          : ''
      return `${product.shortName || product.name}${variantTag} (×${quantity})`
    })
    .join(', ')

  const orderDetails =
    order.comboDiscount > 0
      ? `${baseOrderDetails} [Combo Discount: -৳${order.comboDiscount}]`
      : baseOrderDetails

  const location = order.customer.area === 'insideDhaka' ? 'Inside Dhaka' : 'Outside Dhaka'

  if (appsScriptUrl) {
    try {
      const payload = {
        orderNumber: idempotencyKey,
        orderDate,
        customerName: order.customer.name,
        mobileNumber: order.customer.phone,
        fullAddress: order.customer.address,
        location,
        itemPrice: order.subtotal,
        deliveryCharge: order.deliveryCharge,
        totalPrice: order.total,
        orderDetails,
        orderStatus: 'Pending',
      }

      const response = await fetch(appsScriptUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        redirect: 'follow',
        cache: 'no-store',
      })

      if (!response.ok) {
        throw new Error('APPS_SCRIPT_FAILED')
      }

      return NextResponse.json({ success: true, orderId: idempotencyKey }, { status: 201 })
    } catch {
      return NextResponse.json(
        { error: 'অর্ডার জমা দেওয়া যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন অথবা 01353647131 নম্বরে ফোন করুন।' },
        { status: 502 },
      )
    }
  }

  const sheetId = process.env.GOOGLE_SHEET_ID
  const serviceAccountEmail = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL
  const privateKey = process.env.GOOGLE_PRIVATE_KEY
  if (!sheetId || !serviceAccountEmail || !privateKey) {
    return NextResponse.json({ error: 'অর্ডার সেবা এই মুহূর্তে প্রস্তুত নয়। অনুগ্রহ করে ফোনে অর্ডার করুন: 01353647131' }, { status: 503 })
  }

  const sheetName = process.env.GOOGLE_SHEET_NAME || 'Orders'
  if (!/^[\p{L}\p{N} _-]{1,80}$/u.test(sheetName)) return NextResponse.json({ error: 'অর্ডার সেবা কনফিগার করা যায়নি।' }, { status: 503 })

  try {
    const accessToken = await getGoogleAccessToken(serviceAccountEmail, privateKey)
    const baseUrl = `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(sheetId)}/values`
    const header = { Authorization: `Bearer ${accessToken}` }
    const existingResponse = await fetch(`${baseUrl}/${encodeURIComponent(`'${sheetName}'!A:A`)}?majorDimension=COLUMNS`, { headers: header, cache: 'no-store' })
    if (!existingResponse.ok) throw new Error('SHEET_LOOKUP_FAILED')
    const existingData = await existingResponse.json() as { values?: string[][] }
    const existingOrderIds = existingData.values?.[0] ?? []
    if (existingOrderIds.includes(idempotencyKey)) return NextResponse.json({ success: true, duplicate: true })

    const timestamp = new Date().toISOString()
    const itemsJson = JSON.stringify(order.items.map(({ product, variant, quantity }) => ({ product: product.name, variant, quantity, unitPrice: product.price })))
    const values = [[
      idempotencyKey,
      timestamp,
      order.customer.name,
      order.customer.phone,
      order.customer.address,
      order.customer.area === 'insideDhaka' ? 'ঢাকার ভেতরে' : 'ঢাকার বাইরে',
      itemsJson,
      order.subtotal,
      order.deliveryCharge,
      order.total,
      'নতুন',
      'ক্যাশ অন ডেলিভারি',
    ]]
    const appendResponse = await fetch(`${baseUrl}/${encodeURIComponent(`'${sheetName}'!A:L`)}:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`, {
      method: 'POST',
      headers: { ...header, 'Content-Type': 'application/json' },
      body: JSON.stringify({ values }),
      cache: 'no-store',
    })
    if (!appendResponse.ok) throw new Error('SHEET_APPEND_FAILED')
    return NextResponse.json({ success: true, orderId: idempotencyKey }, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'অর্ডার জমা দেওয়া যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন অথবা 01353647131 নম্বরে ফোন করুন।' }, { status: 502 })
  }
}
