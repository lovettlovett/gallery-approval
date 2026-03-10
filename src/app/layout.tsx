import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Gallery Wall Approval — Frame & Form',
  description: 'Review and approve your custom gallery wall designs',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
