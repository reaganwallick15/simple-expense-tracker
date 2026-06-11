import ReceiptList from '@/components/ReceiptList'
import Link from 'next/link'

export default function ReceiptsPage() {
  return (
    <main className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Receipt History</h1>
            <p className="text-gray-500">All submitted receipts</p>
          </div>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition-colors"
          >
            + Add Receipt
          </Link>
        </div>
        <ReceiptList />
      </div>
    </main>
  )
}
