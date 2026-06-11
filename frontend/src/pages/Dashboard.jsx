import { useCallback, useEffect, useState } from 'react'
import { api } from '../api/client'
import Filters from '../components/Filters'
import FlightBoard from '../components/FlightBoard'
import KPICards from '../components/KPICards'
import Layout from '../components/Layout'

const REFRESH_INTERVAL = 45000

export default function Dashboard() {
  const [vehicles, setVehicles] = useState([])
  const [stats, setStats] = useState(null)
  const [filters, setFilters] = useState({})
  const [loading, setLoading] = useState(true)
  const [lastRefresh, setLastRefresh] = useState(null)

  const fetchData = useCallback(async () => {
    try {
      const [v, s] = await Promise.all([
        api.getVehicles(filters),
        api.getStats(),
      ])
      setVehicles(v)
      setStats(s)
      setLastRefresh(new Date())
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }, [filters])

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

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="font-display text-2xl text-board-accent uppercase tracking-widest">
            Departures & Arrivals
          </h1>
          <div className="text-xs font-board text-board-text/50">
            {lastRefresh && (
              <>Last updated: {lastRefresh.toLocaleTimeString()} · Auto-refresh 45s</>
            )}
          </div>
        </div>

        <KPICards stats={stats} />

        <Filters
          filters={filters}
          onChange={setFilters}
          onClear={() => setFilters({})}
        />

        {loading ? (
          <div className="text-center py-20 text-board-text/50 font-board animate-pulse">
            Loading flight board...
          </div>
        ) : (
          <FlightBoard vehicles={vehicles} />
        )}
      </div>
    </Layout>
  )
}
