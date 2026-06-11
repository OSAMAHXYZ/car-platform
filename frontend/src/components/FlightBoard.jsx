import { formatCountdown, formatDate, rowColorClass } from '../utils/format'

const COLUMNS = [
  { key: 'vehicle_number', label: 'Vehicle #', width: 'w-28' },
  { key: 'model', label: 'Model', width: 'w-48' },
  { key: 'vin', label: 'VIN', width: 'w-36' },
  { key: 'status', label: 'Status', width: 'w-40' },
  { key: 'invoice_date', label: 'Invoice Date', width: 'w-32' },
  { key: 'countdown', label: 'Time to Departure', width: 'w-36' },
  { key: 'replacement_vehicle_number', label: 'Replacement #', width: 'w-32' },
  { key: 'expected_arrival_date', label: 'Expected Arrival', width: 'w-36' },
  { key: 'arrival_status', label: 'Arrival Status', width: 'w-32' },
]

export default function FlightBoard({ vehicles, large = false, onRowClick }) {
  const textSize = large ? 'text-lg' : 'text-sm'
  const headerSize = large ? 'text-base' : 'text-xs'

  return (
    <div className="overflow-x-auto border border-board-border rounded-lg">
      <table className={`w-full font-board ${textSize}`}>
        <thead>
          <tr className="bg-board-panel border-b-2 border-board-accent">
            {COLUMNS.map((col) => (
              <th
                key={col.key}
                className={`${col.width} px-3 py-3 text-left uppercase tracking-wider text-board-accent ${headerSize} font-display`}
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {vehicles.length === 0 ? (
            <tr>
              <td
                colSpan={COLUMNS.length}
                className="text-center py-12 text-board-text/50"
              >
                No vehicles match your filters
              </td>
            </tr>
          ) : (
            vehicles.map((v) => (
              <tr
                key={v.id}
                className={`${rowColorClass(v.row_color)} border-b border-board-border/50 animate-slide-in transition-colors duration-500 ${
                  onRowClick ? 'cursor-pointer hover:brightness-125' : ''
                }`}
                onClick={() => onRowClick?.(v)}
              >
                <td className="px-3 py-2 font-bold text-board-accent">
                  {v.vehicle_number}
                </td>
                <td className="px-3 py-2">{v.model}</td>
                <td className="px-3 py-2 text-board-text/70">{v.vin || '—'}</td>
                <td className="px-3 py-2">
                  <StatusBadge status={v.status} />
                </td>
                <td className="px-3 py-2">{formatDate(v.invoice_date)}</td>
                <td className="px-3 py-2 font-bold tabular-nums">
                  {formatCountdown(v.time_remaining_seconds)}
                </td>
                <td className="px-3 py-2">{v.replacement_vehicle_number || '—'}</td>
                <td className="px-3 py-2">{formatDate(v.expected_arrival_date)}</td>
                <td className="px-3 py-2">{v.arrival_status || '—'}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  )
}

function StatusBadge({ status }) {
  const colors = {
    Available: 'bg-emerald-600/30 text-emerald-300',
    Reserved: 'bg-blue-600/30 text-blue-300',
    'Invoice Created': 'bg-yellow-600/30 text-yellow-300',
    'Leaving Soon': 'bg-orange-600/30 text-orange-300',
    'Final Call': 'bg-red-600/30 text-red-300 animate-pulse',
    Delivered: 'bg-gray-600/30 text-gray-400',
    'Replacement Arriving': 'bg-cyan-600/30 text-cyan-300',
    Delayed: 'bg-red-600/30 text-red-300',
  }
  return (
    <span
      className={`inline-block px-2 py-0.5 rounded text-xs uppercase tracking-wide ${
        colors[status] || 'bg-board-panel text-board-text'
      }`}
    >
      {status}
    </span>
  )
}
