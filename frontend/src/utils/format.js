export function formatCountdown(seconds) {
  if (seconds == null) return '—'
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = seconds % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

export function formatDate(dateStr) {
  if (!dateStr) return '—'
  const d = new Date(dateStr + 'T00:00:00')
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  })
}

export function rowColorClass(color) {
  const map = {
    green: 'board-row-green',
    yellow: 'board-row-yellow',
    orange: 'board-row-orange',
    red: 'board-row-red',
    blue: 'board-row-blue',
    default: 'board-row-default',
  }
  return map[color] || map.default
}
