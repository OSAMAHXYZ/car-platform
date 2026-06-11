export default function KPICards({ stats, large = false }) {
  if (!stats) return null

  const cards = [
    { label: 'Total in Showroom', value: stats.total_in_showroom, color: 'text-emerald-400' },
    { label: 'Leaving Today', value: stats.leaving_today, color: 'text-yellow-400' },
    { label: 'Arrivals Today', value: stats.expected_arrivals_today, color: 'text-blue-400' },
    { label: 'Delayed Arrivals', value: stats.delayed_arrivals, color: 'text-red-400' },
    { label: 'Available Display', value: stats.available_display, color: 'text-board-accent' },
  ]

  return (
    <div
      className={`grid gap-3 ${
        large
          ? 'grid-cols-5 gap-4'
          : 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-5'
      }`}
    >
      {cards.map((card) => (
        <div key={card.label} className="kpi-card animate-slide-in">
          <div
            className={`font-display font-bold ${card.color} ${
              large ? 'text-4xl' : 'text-2xl'
            }`}
          >
            {card.value}
          </div>
          <div
            className={`text-board-text/60 uppercase tracking-wider mt-1 ${
              large ? 'text-sm' : 'text-xs'
            }`}
          >
            {card.label}
          </div>
        </div>
      ))}
    </div>
  )
}
