import { useState } from 'react'
import { api } from '../api/client'
import Layout from '../components/Layout'

export default function Upload() {
  const [file, setFile] = useState(null)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleUpload = async (e) => {
    e.preventDefault()
    if (!file) return
    setError('')
    setResult(null)
    setLoading(true)
    try {
      const res = await api.uploadExcel(file)
      setResult(res)
      setFile(null)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Layout>
      <div className="max-w-2xl mx-auto space-y-6">
        <h1 className="font-display text-2xl text-board-accent uppercase tracking-widest">
          Excel Upload
        </h1>

        <div className="bg-board-panel border border-board-border rounded-lg p-6 space-y-4">
          <p className="text-sm text-board-text/70">
            Upload an Excel file (.xlsx) with columns: Vehicle Number, Model, VIN,
            Invoice Date, Replacement Vehicle, Expected Arrival, Status, Arrival Status.
          </p>

          <form onSubmit={handleUpload} className="space-y-4">
            <input
              type="file"
              accept=".xlsx,.xls"
              className="input-field"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
            />
            <button
              type="submit"
              className="btn-primary"
              disabled={!file || loading}
            >
              {loading ? 'Uploading...' : 'Upload & Import'}
            </button>
          </form>

          {error && (
            <div className="bg-red-900/30 border border-red-500/50 text-red-300 px-4 py-2 rounded text-sm">
              {error}
            </div>
          )}

          {result && (
            <div className="bg-emerald-900/20 border border-emerald-500/30 rounded p-4 space-y-2">
              <p className="text-emerald-300">
                Imported: {result.imported} · Updated: {result.updated}
              </p>
              {result.errors?.length > 0 && (
                <ul className="text-sm text-red-300 list-disc pl-5">
                  {result.errors.map((err, i) => (
                    <li key={i}>{err}</li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        <a
          href="/sample-vehicles.xlsx"
          className="text-board-accent text-sm hover:underline"
          download
        >
          Download sample template
        </a>
      </div>
    </Layout>
  )
}
