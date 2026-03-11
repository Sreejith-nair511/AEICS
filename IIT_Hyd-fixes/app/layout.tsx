import type { Metadata, Viewport } from 'next'
import { Geist, Geist_Mono, Playfair_Display } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import { Toaster } from 'sonner'
import { ClerkProvider } from '@clerk/nextjs'
import './globals.css'

const geist = Geist({ subsets: ["latin"], variable: '--font-sans' });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: '--font-mono' });
const playfair = Playfair_Display({ 
  subsets: ["latin"], 
  weight: ["400", "500", "600", "700"], 
  variable: '--font-serif' 
});

export const metadata: Metadata = {
  title: 'Aegis Credit Intelligence',
  description: 'Institutional-grade credit decisioning platform',
  icons: {
    icon: "/favicon.svg"
  },
}

export const viewport: Viewport = {
  themeColor: '#020617',
  colorScheme: 'dark',
  userScalable: false,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <ClerkProvider>
      <html lang="en" suppressHydrationWarning className={`dark ${geist.variable} ${geistMono.variable} ${playfair.variable}`}>
        <body className="font-sans antialiased bg-[#1a1f2e] text-slate-100">
          {children}
          <Toaster theme="dark" />
          <Analytics />
        </body>
      </html>
    </ClerkProvider>
  )
}

