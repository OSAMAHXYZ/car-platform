const STATUSES = [
  'Available',
  'Reserved',
  'Invoice Created',
  'Leaving Soon',
  'Final Call',
  'Delivered',
  'Replacement Arriving',
  'Delayed',
]

export default function Filters({ filters, onChange, onClear }) {
  const set = (key, value) => onChange({ ...filters, [key]: value })

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 p-4 bg-board-panel border border-board-border rounded-lg">
      <input
        className="input-field"
        placeholder="Vehicle #"
        value={filters.vehicle_number || ''}
        onChange={(e) => set('vehicle_number', e.target.value)}
      />
      <input
        className="input-field"
        placeholder="Model"
        value={filters.model || ''}
        onChange={(e) => set('model', e.target.value)}
      />
      <select
        className="input-field"
        value={filters.status || ''}
        onChange={(e) => set('status', e.target.value)}
      >
        <option value="">All Statuses</option>
        {STATUSES.map((s) => (
          <option key={s} value={s}>
            {s}
          </option>
        ))}
      </select>
      <input
        type="date"
        className="input-field"
        value={filters.invoice_date || ''}
        onChange={(e) => set('invoice_date', e.target.value)}
        title="Invoice Date"
      />
      <input
        type="date"
        className="input-field"
        value={filters.expected_arrival_date || ''}
        onChange={(e) => set('expected_arrival_date', e.target.value)}
        title="Expected Arrival"
      />
      <button className="btn-secondary" onClick={onClear}>
        Clear Filters
      </button>
    </div>
  )
}
