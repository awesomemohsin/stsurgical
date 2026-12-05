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

const META_PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID || '1801661841131211'

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="bn">
      <head>
        {/* Meta Pixel Code */}
        <script
          dangerouslySetInnerHTML={{
            __html: `!function(f,b,e,v,n,t,s)
{if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};
if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];
s.parentNode.insertBefore(t,s)}(window, document,'script',
'https://connect.facebook.net/en_US/fbevents.js');
fbq('init', '${META_PIXEL_ID}');
fbq('track', 'PageView');`,
          }}
        />
        {/* End Meta Pixel Code */}
      </head>
      <body className="antialiased">
        <noscript>
          <img
            height="1"
            width="1"
            style={{ display: 'none' }}
            src={`https://www.facebook.com/tr?id=${META_PIXEL_ID}&ev=PageView&noscript=1`}
            alt=""
          />
        </noscript>
        {children}
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
