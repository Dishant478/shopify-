import type { Metadata, Viewport } from 'next'
import './globals.css'
import Header from './components/Header'
import Footer from './components/Footer'

export const metadata: Metadata = {
  title: 'ShopForge AI - Generate Shopify Sections with AI',
  description: 'Create Shopify Liquid templates, JSON schemas, and CSS with simple text prompts using AI',
  keywords: 'Shopify, Liquid, AI, sections, templates, e-commerce',
  authors: [{ name: 'ShopForge AI' }],
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="antialiased min-h-screen flex flex-col">
        <Header />
        <main className="flex-grow pt-16">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  )
}
