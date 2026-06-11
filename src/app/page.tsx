import ReceiptForm from '@/components/ReceiptForm'

export default function Home() {
  return (
    <main className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-lg mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Receipt Tracker</h1>
        <p className="text-gray-500 mb-8">Submit a new receipt</p>
        <ReceiptForm />
      </div>
    </main>
  )
}
