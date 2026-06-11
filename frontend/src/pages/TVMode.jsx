import { useCallback, useEffect, useState } from 'react'
import { api } from '../api/client'
import FlightBoard from '../components/FlightBoard'
import KPICards from '../components/KPICards'
import Layout from '../components/Layout'
import LiveClock from '../components/LiveClock'

const REFRESH_INTERVAL = 30000

export default function TVMode() {
  const [vehicles, setVehicles] = useState([])
  const [stats, setStats] = useState(null)

  const fetchData = useCallback(async () => {
    try {
      const [v, s] = await Promise.all([api.getVehicles(), api.getStats()])
      setVehicles(v)
      setStats(s)
    } catch (err) {
      console.error(err)
    }
  }, [])

  useEffect(() => {
    fetchData()
    const id = setInterval(fetchData, REFRESH_INTERVAL)
    return () => clearInterval(id)
  }, [fetchData])

  useEffect(() => {
    const id = setInterval(() => {
      setVehicles((prev) =>
        prev.map((v) => ({
          ...v,
          time_remaining_seconds:
            v.time_remaining_seconds != null
              ? Math.max(0, v.time_remaining_seconds - 1)
              : null,
        }))
      )
    }, 1000)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    const enterFullscreen = () => {
      document.documentElement.requestFullscreen?.().catch(() => {})
    }
    const handleKey = (e) => {
      if (e.key === 'f' || e.key === 'F') enterFullscreen()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [])

  return (
    <Layout tvMode>
      <div className="space-y-6">
        <div className="flex items-center justify-between border-b-2 border-board-accent pb-4">
          <div>
            <h1 className="font-display text-4xl text-board-accent tracking-[0.3em] uppercase">
              Showroom Flight Board
            </h1>
            <p className="font-board text-board-text/50 mt-1 text-lg">
              Live Vehicle Departures & Arrivals · Press F for fullscreen
            </p>
          </div>
          <LiveClock large />
        </div>

        <KPICards stats={stats} large />
        <FlightBoard vehicles={vehicles} large />
      </div>
    </Layout>
  )
}
