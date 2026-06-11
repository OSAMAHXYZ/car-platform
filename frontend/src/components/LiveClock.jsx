import { useEffect, useState } from 'react'

export default function LiveClock({ large = false }) {
  const [now, setNow] = useState(new Date())

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(id)
  }, [])

  const time = now.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  })
  const date = now.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })

  return (
    <div className={`text-right ${large ? 'scale-110' : ''}`}>
      <div
        className={`font-board text-board-accent tracking-widest ${
          large ? 'text-4xl' : 'text-2xl'
        }`}
      >
        {time}
      </div>
      <div className={`text-board-text/70 ${large ? 'text-lg' : 'text-sm'}`}>
        {date}
      </div>
    </div>
  )
}
