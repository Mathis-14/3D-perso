import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import './globals.css'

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
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
