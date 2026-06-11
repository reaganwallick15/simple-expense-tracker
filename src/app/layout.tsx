import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import Link from 'next/link'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Receipt Tracker',
  description: 'Simple expense receipt management',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <nav className="bg-white border-b border-gray-200">
          <div className="max-w-4xl mx-auto px-4 h-14 flex items-center gap-6">
            <span className="font-semibold text-gray-900 text-sm">Receipt Tracker</span>
            <div className="flex items-center gap-4 ml-4">
              <Link
                href="/"
                className="text-sm text-gray-600 hover:text-gray-900 font-medium transition-colors"
              >
                Submit Receipt
              </Link>
              <Link
                href="/receipts"
                className="text-sm text-gray-600 hover:text-gray-900 font-medium transition-colors"
              >
                View History
              </Link>
            </div>
          </div>
        </nav>
        {children}
      </body>
    </html>
  )
}
