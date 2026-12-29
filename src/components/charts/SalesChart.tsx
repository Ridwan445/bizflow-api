import { useEffect, useId, useRef, useState } from 'react'
import type { ChartPoint } from '../../data/analytics'
import { cn, formatCompactCurrency, formatCurrency } from '../../lib/format'

function useContainerWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [width, setWidth] = useState(0)

  useEffect(() => {
    const element = ref.current
    if (!element) return
    const observer = new ResizeObserver((entries) => {
      setWidth(entries[0].contentRect.width)
    })
    observer.observe(element)
    setWidth(element.getBoundingClientRect().width)
    return () => observer.disconnect()
  }, [])

  return { ref, width }
}

function smoothPath(points: { x: number; y: number }[]): string {
  if (points.length === 0) return ''
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`
  let d = `M ${points[0].x} ${points[0].y}`
  for (let i = 1; i < points.length; i += 1) {
    const previous = points[i - 1]
    const current = points[i]
    const middle = (previous.x + current.x) / 2
    d += ` C ${middle} ${previous.y}, ${middle} ${current.y}, ${current.x} ${current.y}`
  }
  return d
}

export function SalesChart({
  data,
  variant = 'area',
  height = 240,
  className,
}: {
  data: ChartPoint[]
  variant?: 'area' | 'bar'
  height?: number
  className?: string
}) {
  const { ref, width } = useContainerWidth<HTMLDivElement>()
  const [hover, setHover] = useState<number | null>(null)
  const gradientId = useId().replace(/[^a-zA-Z0-9]/g, '')

  const padding = { top: 14, right: 10, bottom: 26, left: 48 }
  const innerWidth = Math.max(0, width - padding.left - padding.right)
  const innerHeight = Math.max(0, height - padding.top - padding.bottom)

  const values = data.map((point) => point.value)
  const rawMax = Math.max(...values, 1)
  const magnitude = Math.pow(10, Math.floor(Math.log10(rawMax)))
  const step = Math.ceil(rawMax / (magnitude * 3)) * magnitude
  const max = step * 3
  const ticks = [0, step, step * 2, step * 3]

  const pointAt = (index: number) => {
    const x = data.length <= 1 ? padding.left + innerWidth / 2 : padding.left + (innerWidth * index) / (data.length - 1)
    const y = padding.top + innerHeight - (data[index].value / max) * innerHeight
    return { x, y }
  }

  const points = data.map((_, index) => pointAt(index))
  const linePath = smoothPath(points)
  const areaPath = points.length
    ? `${linePath} L ${points[points.length - 1].x} ${padding.top + innerHeight} L ${points[0].x} ${padding.top + innerHeight} Z`
    : ''

  const bandWidth = data.length ? innerWidth / data.length : 0
  const barWidth = Math.max(4, Math.min(30, bandWidth * 0.55))

  const labelEvery = Math.max(1, Math.ceil(data.length / 7))

  const handleMove = (event: React.PointerEvent<SVGSVGElement>) => {
    if (!data.length) return
    const rect = event.currentTarget.getBoundingClientRect()
    const x = event.clientX - rect.left
    const index =
      variant === 'bar'
        ? Math.floor((x - padding.left) / bandWidth)
        : Math.round(((x - padding.left) / Math.max(1, innerWidth)) * (data.length - 1))
    setHover(Math.min(data.length - 1, Math.max(0, index)))
  }

  const active = hover !== null ? data[hover] : null
  const activePoint =
    hover !== null
      ? variant === 'bar'
        ? { x: padding.left + bandWidth * hover + bandWidth / 2, y: padding.top + innerHeight - (data[hover].value / max) * innerHeight }
        : points[hover]
      : null

  return (
    <div ref={ref} className={cn('relative w-full', className)} style={{ height }}>
      {width > 0 ? (
        <>
          <svg
            width={width}
            height={height}
            role="img"
            aria-label="Sales chart"
            onPointerMove={handleMove}
            onPointerLeave={() => setHover(null)}
          >
            <defs>
              <linearGradient id={`fill-${gradientId}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#465BFA" stopOpacity="0.16" />
                <stop offset="100%" stopColor="#465BFA" stopOpacity="0" />
              </linearGradient>
            </defs>

            {ticks.map((tick) => {
              const y = padding.top + innerHeight - (tick / max) * innerHeight
              return (
                <g key={tick}>
                  <line
                    x1={padding.left}
                    x2={width - padding.right}
                    y1={y}
                    y2={y}
                    stroke="#EDF0F6"
                    strokeWidth="1"
                    strokeDasharray={tick === 0 ? undefined : '3 4'}
                  />
                  <text x={padding.left - 10} y={y + 3.5} textAnchor="end" className="fill-[#94A3B8] text-[10px]">
                    {formatCompactCurrency(tick)}
                  </text>
                </g>
              )
            })}

            {variant === 'area' ? (
              <>
                <path d={areaPath} fill={`url(#fill-${gradientId})`} />
                <path d={linePath} fill="none" stroke="#465BFA" strokeWidth="2" strokeLinecap="round" />
              </>
            ) : (
              data.map((point, index) => {
                const x = padding.left + bandWidth * index + (bandWidth - barWidth) / 2
                const barHeight = Math.max(2, (point.value / max) * innerHeight)
                return (
                  <rect
                    key={`${point.label}-${index}`}
                    x={x}
                    y={padding.top + innerHeight - barHeight}
                    width={barWidth}
                    height={barHeight}
                    rx="3"
                    fill={hover === index ? '#3B4EDB' : '#465BFA'}
                    opacity={hover === null || hover === index ? 1 : 0.55}
                  />
                )
              })
            )}

            {activePoint ? (
              <>
                <line
                  x1={activePoint.x}
                  x2={activePoint.x}
                  y1={padding.top}
                  y2={padding.top + innerHeight}
                  stroke="#C7CDFF"
                  strokeWidth="1"
                />
                <circle cx={activePoint.x} cy={activePoint.y} r="4.5" fill="#FFFFFF" stroke="#465BFA" strokeWidth="2.5" />
              </>
            ) : null}

            {data.map((point, index) =>
              index % labelEvery === 0 || index === data.length - 1 ? (
                <text
                  key={`label-${point.label}-${index}`}
                  x={variant === 'bar' ? padding.left + bandWidth * index + bandWidth / 2 : points[index].x}
                  y={height - 6}
                  textAnchor="middle"
                  className="fill-[#94A3B8] text-[10px]"
                >
                  {point.label}
                </text>
              ) : null,
            )}
          </svg>

          {active && activePoint ? (
            <div
              className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full rounded-lg border border-line bg-surface px-2.5 py-1.5 shadow-raised"
              style={{ left: activePoint.x, top: Math.max(0, activePoint.y - 8) }}
            >
              <p className="text-[10px] font-medium uppercase tracking-wide text-ink-faint">{active.label}</p>
              <p className="text-xs font-semibold text-ink tabular-nums">{formatCurrency(active.value)}</p>
            </div>
          ) : null}
        </>
      ) : null}
    </div>
  )
}
