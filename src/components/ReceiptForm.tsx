'use client'

import { useState, useRef, ChangeEvent, FormEvent } from 'react'

const CARD_TYPES = ['Amex', 'Visa', 'Mastercard', 'Discover', 'Other']

interface FormState {
  customerName: string
  vendor: string
  date: string
  cardType: string
}

export default function ReceiptForm() {
  const [form, setForm] = useState<FormState>({
    customerName: '',
    vendor: '',
    date: '',
    cardType: 'Visa',
  })
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<{ success: boolean; message: string } | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  function handleChange(e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const selected = e.target.files?.[0] ?? null
    setFile(selected)
    if (selected) {
      const url = URL.createObjectURL(selected)
      setPreview(url)
    } else {
      setPreview(null)
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!file) {
      setResult({ success: false, message: 'Please select a receipt image.' })
      return
    }

    setLoading(true)
    setResult(null)

    try {
      const fd = new FormData()
      fd.append('customerName', form.customerName)
      fd.append('vendor', form.vendor)
      fd.append('date', form.date)
      fd.append('cardType', form.cardType)
      fd.append('receipt', file)

      const res = await fetch('/api/receipts', { method: 'POST', body: fd })
      const data = await res.json()

      if (!res.ok || data.error) {
        setResult({ success: false, message: data.error ?? 'Submission failed.' })
      } else {
        setResult({ success: true, message: 'Receipt submitted successfully!' })
        setForm({ customerName: '', vendor: '', date: '', cardType: 'Visa' })
        setFile(null)
        setPreview(null)
        if (fileInputRef.current) fileInputRef.current.value = ''
      }
    } catch {
      setResult({ success: false, message: 'Network error. Please try again.' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8 space-y-6"
    >
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="customerName">
          Customer Name
        </label>
        <input
          id="customerName"
          name="customerName"
          type="text"
          required
          value={form.customerName}
          onChange={handleChange}
          placeholder="Jane Doe"
          className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="vendor">
          Vendor
        </label>
        <input
          id="vendor"
          name="vendor"
          type="text"
          required
          value={form.vendor}
          onChange={handleChange}
          placeholder="Acme Corp"
          className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="date">
          Receipt Date
        </label>
        <input
          id="date"
          name="date"
          type="date"
          required
          value={form.date}
          onChange={handleChange}
          className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="cardType">
          Card Type
        </label>
        <select
          id="cardType"
          name="cardType"
          value={form.cardType}
          onChange={handleChange}
          className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
        >
          {CARD_TYPES.map((ct) => (
            <option key={ct} value={ct}>
              {ct}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Receipt Image
        </label>
        <div className="mt-1">
          <input
            ref={fileInputRef}
            id="receipt"
            name="receipt"
            type="file"
            accept="image/*,application/pdf"
            required
            onChange={handleFileChange}
            className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer"
          />
        </div>
        {preview && (
          <div className="mt-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={preview}
              alt="Receipt preview"
              className="max-h-48 rounded-lg border border-gray-200 object-contain"
            />
          </div>
        )}
      </div>

      {result && (
        <div
          className={`rounded-lg px-4 py-3 text-sm font-medium ${
            result.success
              ? 'bg-green-50 text-green-800 border border-green-200'
              : 'bg-red-50 text-red-800 border border-red-200'
          }`}
        >
          {result.message}
        </div>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
      >
        {loading ? 'Uploading...' : 'Submit Receipt'}
      </button>
    </form>
  )
}
