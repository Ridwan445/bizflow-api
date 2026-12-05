import { useEffect, useState } from 'react'

/** Simulates an initial data fetch so tables can show a realistic loading state. */
export function useDelayedLoading(ms = 450): boolean {
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), ms)
    return () => clearTimeout(timer)
  }, [ms])

  return loading
}
