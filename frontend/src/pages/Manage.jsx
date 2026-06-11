import { useCallback, useEffect, useState } from 'react'
import { api } from '../api/client'
import FlightBoard from '../components/FlightBoard'
import Layout from '../components/Layout'

const STATUSES = [
  'Available', 'Reserved', 'Invoice Created', 'Leaving Soon',
  'Final Call', 'Delivered', 'Replacement Arriving', 'Delayed',
]
const ARRIVAL_STATUSES = ['Scheduled', 'In Transit', 'Arrived', 'Delayed', 'Cancelled']

export default function Manage() {
  const [vehicles, setVehicles] = useState([])
  const [selected, setSelected] = useState(null)
  const [form, setForm] = useState({})
  const [showNew, setShowNew] = useState(false)
  const [message, setMessage] = useState('')

  const load = useCallback(async () => {
    const v = await api.getVehicles({ active_only: 'false' })
    setVehicles(v)
  }, [])

  useEffect(() => { load() }, [load])

  const openEdit = (v) => {
    setSelected(v)
    setForm({
      vehicle_number: v.vehicle_number,
      model: v.model,
      vin: v.vin || '',
      status: v.status,
      invoice_date: v.invoice_date || '',
      replacement_vehicle_number: v.replacement_vehicle_number || '',
      expected_arrival_date: v.expected_arrival_date || '',
      arrival_status: v.arrival_status || '',
      notes: v.notes || '',
    })
    setShowNew(false)
  }

  const save = async () => {
    try {
      const payload = { ...form }
      if (!payload.vin) payload.vin = null
      if (!payload.invoice_date) payload.invoice_date = null
      if (!payload.expected_arrival_date) payload.expected_arrival_date = null
      if (!payload.replacement_vehicle_number) payload.replacement_vehicle_number = null
      if (!payload.arrival_status) payload.arrival_status = null
      if (!payload.notes) payload.notes = null

      if (selected) {
        await api.updateVehicle(selected.id, payload)
        setMessage('Vehicle updated')
      } else {
        await api.createVehicle(payload)
        setMessage('Vehicle created')
      }
      setSelected(null)
      setShowNew(false)
      load()
    } catch (err) {
      setMessage(err.message)
    }
  }

  const newVehicle = () => {
    setSelected(null)
    setShowNew(true)
    setForm({
      vehicle_number: '',
      model: '',
      vin: '',
      status: 'Available',
      invoice_date: '',
      replacement_vehicle_number: '',
      expected_arrival_date: '',
      arrival_status: '',
      notes: '',
    })
  }

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="font-display text-2xl text-board-accent uppercase tracking-widest">
            Manage Vehicles
          </h1>
          <button className="btn-primary" onClick={newVehicle}>
            + Add Vehicle
          </button>
        </div>

        {message && (
          <div className="bg-board-panel border border-board-border rounded px-4 py-2 text-sm">
            {message}
          </div>
        )}

        <FlightBoard vehicles={vehicles} onRowClick={openEdit} />

        {(selected || showNew) && (
          <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
            <div className="bg-board-panel border border-board-border rounded-lg p-6 w-full max-w-lg space-y-4 max-h-[90vh] overflow-y-auto">
              <h2 className="font-display text-lg text-board-accent">
                {selected ? `Edit ${selected.vehicle_number}` : 'New Vehicle'}
              </h2>

              <div className="grid grid-cols-2 gap-3">
                <Field label="Vehicle #" value={form.vehicle_number}
                  onChange={(v) => setForm({ ...form, vehicle_number: v })} />
                <Field label="Model" value={form.model}
                  onChange={(v) => setForm({ ...form, model: v })} />
                <Field label="VIN" value={form.vin}
                  onChange={(v) => setForm({ ...form, vin: v })} />
                <div>
                  <label className="text-xs uppercase text-board-text/60">Status</label>
                  <select className="input-field" value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}>
                    {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <Field label="Invoice Date" type="date" value={form.invoice_date}
                  onChange={(v) => setForm({ ...form, invoice_date: v })} />
                <Field label="Replacement #" value={form.replacement_vehicle_number}
                  onChange={(v) => setForm({ ...form, replacement_vehicle_number: v })} />
                <Field label="Expected Arrival" type="date" value={form.expected_arrival_date}
                  onChange={(v) => setForm({ ...form, expected_arrival_date: v })} />
                <div>
                  <label className="text-xs uppercase text-board-text/60">Arrival Status</label>
                  <select className="input-field" value={form.arrival_status}
                    onChange={(e) => setForm({ ...form, arrival_status: e.target.value })}>
                    <option value="">—</option>
                    {ARRIVAL_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>

              <Field label="Notes" value={form.notes}
                onChange={(v) => setForm({ ...form, notes: v })} />

              <div className="flex gap-3 justify-end">
                <button className="btn-secondary" onClick={() => { setSelected(null); setShowNew(false) }}>
                  Cancel
                </button>
                <button className="btn-primary" onClick={save}>Save</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  )
}

function Field({ label, value, onChange, type = 'text' }) {
  return (
    <div>
      <label className="text-xs uppercase text-board-text/60">{label}</label>
      <input
        type={type}
        className="input-field"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  )
}
