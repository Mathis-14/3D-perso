import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { Analytics } from '@vercel/analytics/next'
import { Sora, Inter, JetBrains_Mono } from 'next/font/google'
import './globals.css'

const sora = Sora({
  subsets: ['latin'],
  variable: '--font-display',
  weight: ['300', '400', '500', '600', '700'],
  display: 'swap'
})

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-body',
  display: 'swap'
})

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap'
})

export const metadata: Metadata = {
  title: 'Mathis Villaret | LLM Apps, Quant Research, 3D Systems',
  description:
    'Personal site for Mathis Villaret, HEC Paris x ENSAE student building LLM-powered products and quantitative finance systems.',
  metadataBase: new URL('https://mathis-villaret.vercel.app'),
  openGraph: {
    title: 'Mathis Villaret',
    description:
      'LLM-powered applications, quantitative finance research, and interactive 3D product craft.',
    type: 'website'
  }
}

interface RootLayoutProps {
  children: ReactNode
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="en" className={`${sora.variable} ${inter.variable} ${jetbrainsMono.variable}`}>
      <head>
        <link rel="preload" href="/env/workshop-studio-1k.hdr" as="fetch" crossOrigin="anonymous" />
        <link rel="preload" href="/textures/coil/torus-brass-albedo.png" as="image" />
        <link rel="preload" href="/textures/workshop/wood-grain-albedo.png" as="image" />
      </head>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  )
}
