import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'ST Surgical | স্বাস্থ্য ও সার্জিক্যাল পণ্য',
  description: 'দৈনন্দিন যত্ন ও আরামের জন্য বাছাই করা স্বাস্থ্য ও সার্জিক্যাল পণ্য। সহজ অর্ডার, ক্যাশ অন ডেলিভারি এবং দেশজুড়ে ডেলিভারি।',
  generator: 'Next.js',
  icons: {
    icon: '/logo.ico',
    shortcut: '/logo.ico',
    apple: '/logo.png',
  },
  openGraph: {
    title: 'ST Surgical | স্বাস্থ্য ও সার্জিক্যাল পণ্য',
    description: 'দৈনন্দিন যত্ন ও আরামের জন্য বাছাই করা স্বাস্থ্য ও সার্জিক্যাল পণ্য। সারা দেশে ক্যাশ অন ডেলিভারি।',
    images: ['/logo.png'],
  },
}

export const viewport: Viewport = {
  colorScheme: 'light',
  themeColor: '#0758b8',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="bn">
      <body className="antialiased">
        {children}
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
