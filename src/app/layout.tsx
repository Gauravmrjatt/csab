import { Quicksand } from 'next/font/google'
import Script from 'next/script'
import './(frontend)/globals.css'

const quicksand = Quicksand({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  display: 'swap',
  variable: '--font-quicksand',
})

export const metadata = {
  description: 'Expert JEE counselling for B.Tech, B.Arch, B.Arch & Planning admissions in India. College predictor, rank analysis, and personalised counselling guidance.',
  title: {
    default: 'JEE Counselling',
    template: '%s | JEE Counselling',
  },
  icons: {
    icon: [
      { url: '/favicon.svg', type: 'image/svg+xml' },
      { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
      { url: '/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
    ],
    shortcut: '/favicon.ico',
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  openGraph: {
    siteName: 'JEE Counselling',
    type: 'website',
    locale: 'en_IN',
  },
  robots: {
    index: true,
    follow: true,
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={quicksand.variable}>
      <body className="min-h-screen bg-background font-sans antialiased gov-dots">
        {children}
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-Q4SJYP45EQ"
          strategy="lazyOnload"
        />
        <Script id="google-analytics" strategy="lazyOnload">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-Q4SJYP45EQ');
          `}
        </Script>
      </body>
    </html>
  )
}
