import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Barcode Generator',
  description: 'Upload a CSV and download a ZIP with PNG barcodes + an Excel sheet',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
