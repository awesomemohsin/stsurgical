export type Product = {
  id: string
  name: string
  shortName: string
  price: number
  compareAt?: number
  category: string
  image: string
  images: string[]
  description: string
  features: string[]
  badge?: string
  enabled?: boolean
  variantType?: 'color' | 'size'
  variants?: string[]
}

export const products: Product[] = [
  {
    id: 'sitz-bath-bowl',
    name: 'Sitz Bath Bowl',
    shortName: 'Sitz Bath Bowl (সিটজ বাথ বোল)',
    price: 999,
    compareAt: 1600,
    category: 'ব্যক্তিগত যত্ন',
    image: '/images/SITZ BATH/sitz bath (1).webp',
    images: [
      '/images/SITZ BATH/sitz bath (1).webp',
      '/images/SITZ BATH/sitz bath (2).webp',
      '/images/SITZ BATH/sitz bath (3).webp',
      '/images/SITZ BATH/sitz bath (4).webp',
      '/images/SITZ BATH/sitz bath (5).webp',
    ],
    description: 'উষ্ণ বাথ থেরাপিতে পাইলস, ফিশার ও প্রসবোত্তর ব্যথায় দ্রুত স্বস্তি।',
    features: [
      'যেকোনো কমোডে সহজে ফিট হয়',
      'উষ্ণ পানির ভাপ ও সিটজ বাথ থেরাপিতে অত্যন্ত আরামদায়ক',
      'পাইলস, ফিশার, কোষ্ঠকাঠিন্য ও প্রসবোত্তর ব্যথায় চিকিৎসকের পরামর্শ অনুযায়ী আরাম দেয়',
      'অ্যান্টি-ওভারফ্লো ড্রেনেজ সিস্টেম যা পানি উপচে পড়া রোধ করে',
      'প্রিমিয়াম গ্রেড ও সহজে পরিষ্কারযোগ্য মসৃণ উপাদান',
    ],
    badge: 'ফ্রি ডেলিভারি',
    enabled: true,
    variantType: 'color',
    variants: ['সাদা', 'নীল', 'গোলাপী'],
  },
  {
    id: 'tynor-heel-cushion',
    name: 'Tynor Heel Cushion Pad',
    shortName: 'Tynor Heel Cushion Pad (হিল কুশন)',
    price: 799,
    compareAt: 1200,
    category: 'ফুট কেয়ার',
    image: '/images/Tynoor Hill Cousion Pad/Tynoor Hill Cousion Pad (1).webp',
    images: [
      '/images/Tynoor Hill Cousion Pad/Tynoor Hill Cousion Pad (1).webp',
      '/images/Tynoor Hill Cousion Pad/Tynoor Hill Cousion Pad (2).webp',
      '/images/Tynoor Hill Cousion Pad/Tynoor Hill Cousion Pad (3).webp',
      '/images/Tynoor Hill Cousion Pad/Tynoor Hill Cousion Pad (4).webp',
      '/images/Tynoor Hill Cousion Pad/Tynoor Hill Cousion Pad (5).webp',
    ],
    description: 'গোড়ালি ব্যথা, প্লান্টার ফ্যাসাইটিস ও হিল স্পারের তীব্র ব্যথায় আরামদায়ক সমাধান।',
    features: [
      '১০০% মেডিকেল গ্রেড নরম সিলিকন উপাদান',
      'শক অ্যাবজরবিং প্রযুক্তি হাঁটার সময় গোড়ালির চাপ কমায়',
      'প্লান্টার ফ্যাসাইটিস ও হিল স্পারের ব্যথায় দারুণ আরাম দেয়',
      'যেকোনো জুতা, স্নিকার্স বা স্যান্ডেলের ভেতর সহজে ব্যবহারযোগ্য',
      'দীর্ঘদিন ব্যবহারে আকৃতি নষ্ট হয় না ও সহজে ধোয়া যায়',
    ],
    badge: 'সেরা অফার',
    enabled: true,
    variantType: 'size',
    variants: ['M', 'L', 'XL'],
  },
  {
    id: 'ring-cushion',
    name: 'Ring Cushion',
    shortName: 'Ring Cushion (রিং কুশন)',
    price: 599,
    compareAt: 950,
    category: 'সিটিং সাপোর্ট',
    image: '/images/Ring Cousion/ring cousion (1).webp',
    images: [
      '/images/Ring Cousion/ring cousion (1).webp',
      '/images/Ring Cousion/ring cousion (2).webp',
      '/images/Ring Cousion/ring cousion (3).webp',
      '/images/Ring Cousion/ring cousion (4).webp',
      '/images/Ring Cousion/ring cousion (5).webp',
    ],
    description: 'অর্শ, পাইলস ও দীর্ঘক্ষণ বসে কাজ করার কোমর ব্যথায় আরামদায়ক রিং কুশন।',
    features: [
      'মাঝখানে ফাঁকা বিশেষ রিং ডিজাইন শরীরের নিচের অংশের চাপ মুক্ত রাখে',
      'অর্শ বা পাইলসের রোগী ও দীর্ঘক্ষণ বসে কাজ করার কোমর ও টেলবোন ব্যথায় আরামদায়ক',
      'উচ্চ ঘনত্বের আরামদায়ক মেমোরি ফোম যা দ্রুত বসে যায় না',
      'অফিস চেয়ার, গাড়ি, সোফা বা বিছানায় ব্যবহারের উপযোগী',
      'সহজে বহনযোগ্য ও দীর্ঘস্থায়ী কোয়ালিটি',
    ],
    badge: 'স্পেশাল ছাড়',
    enabled: true,
    variants: ['স্ট্যান্ডার্ড'],
  },
  {
    id: 'insole-full-silicone',
    name: 'Insole Full Silicone',
    shortName: 'Insole Full Silicone (ফুল সিলিকন ইনসোল)',
    price: 1399,
    compareAt: 2000,
    category: 'অর্থোটিক কেয়ার',
    image: '/images/Insole full silicone/insole full silicone (1).webp',
    images: [
      '/images/Insole full silicone/insole full silicone (1).webp',
      '/images/Insole full silicone/insole full silicone (2).webp',
    ],
    description: 'পুরো পায়ের পাতার চাপ, জ্বালাপোড়া ও ক্লান্তি দূর করতে জুতার ভেতর ব্যবহার্য ইনসোল।',
    features: [
      'পুরো পায়ের পাতায় সমান চাপ বজায় রেখে রক্ত সঞ্চালন স্বাভাবিক রাখে',
      'পায়ের পাতার তীব্র ব্যথা, জ্বালাপোড়া ও ক্লান্তি দ্রুত দূর করে',
      'ডায়াবেটিক ফুট ও ফ্ল্যাট ফুটের ব্যথায় অত্যন্ত কার্যকারী ও নিরাপদ',
      'যেকোনো স্নিকার্স, কেডস বা অফিস শু-তে সহজে ফিট হয়',
      'ঘাম প্রতিরোধক ও অ্যান্টি-স্লিপ মেডিকেল সফট সিলিকন',
    ],
    badge: 'ফ্রি ডেলিভারি',
    enabled: true,
    variantType: 'size',
    variants: ['M', 'L', 'XL'],
  },
]

export const SITZ_BATH_COLOR_IMAGES: Record<string, string> = {
  সাদা: '/images/SITZ BATH/sitz bath (4).webp',
  নীল: '/images/SITZ BATH/sitz bath (2).webp',
  গোলাপী: '/images/SITZ BATH/sitz bath (3).webp',
  'হোয়াইট (White)': '/images/SITZ BATH/sitz bath (4).webp',
  'ব্লু (Blue)': '/images/SITZ BATH/sitz bath (2).webp',
  'পিঙ্ক (Pink)': '/images/SITZ BATH/sitz bath (3).webp',
}

export const FREE_DELIVERY_PRODUCT_IDS = ['sitz-bath-bowl', 'insole-full-silicone'] as const

export const SITZ_RING_COMBO = {
  productIds: ['sitz-bath-bowl', 'ring-cushion'] as const,
  regularPrice: 999 + 599,
  comboPrice: 1399,
  discountPerSet: 199,
} as const

export function getComboDiscount(items: Array<{ productId: string; quantity: number }>): number {
  const sitzQty = items.find((i) => i.productId === 'sitz-bath-bowl')?.quantity ?? 0
  const ringQty = items.find((i) => i.productId === 'ring-cushion')?.quantity ?? 0
  return Math.min(sitzQty, ringQty) * SITZ_RING_COMBO.discountPerSet
}

export function hasFreeDelivery(items: Array<{ productId: string }>): boolean {
  return items.some((item) =>
    (FREE_DELIVERY_PRODUCT_IDS as readonly string[]).includes(item.productId),
  )
}

export const DELIVERY_CHARGES = {
  insideDhaka: 80,
  outsideDhaka: 130,
} as const

export const toBengaliNumber = (num: number | string): string => {
  const banglaDigits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯']
  return String(num).replace(/\d/g, (digit) => banglaDigits[Number(digit)] ?? digit)
}

export const formatTaka = (amount: number) => {
  const formatted = amount.toLocaleString('bn-BD')
  return `${formatted} টাকা`
}
