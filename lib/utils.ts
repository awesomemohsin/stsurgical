import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function normalizeBdPhone(phone: string): string {
  const bdDigits = '০১২৩৪৫৬৭৮৯'
  const cleaned = String(phone)
    .replace(/[০-৯]/g, (d) => String(bdDigits.indexOf(d)))
    .replace(/[\s-]/g, '')
  if (cleaned.startsWith('+880')) return cleaned.slice(3)
  if (cleaned.startsWith('880')) return cleaned.slice(2)
  return cleaned
}

export function isValidBdPhone(phone: string): boolean {
  const normalized = normalizeBdPhone(phone)
  return /^01[3-9]\d{8}$/.test(normalized)
}
