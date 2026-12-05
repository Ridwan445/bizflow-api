export interface ChartPoint {
  label: string
  value: number
}

const MONTH_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

const monthlyValues = [
  1420000, 1650000, 1580000, 1820000, 1740000, 2050000, 2280000, 2120000, 2460000, 2680000, 2540000, 2920000,
]

export const monthlySales: ChartPoint[] = monthlyValues.map((value, index) => ({
  label: MONTH_LABELS[index],
  value,
}))

const dailyValues = [
  48, 62, 55, 71, 66, 59, 74, 81, 68, 77, 92, 85, 63, 70, 58, 88, 95, 79, 72, 84, 91, 67, 76, 103, 98, 86, 112, 94,
  121, 108,
]

const dailyLabels = (() => {
  const labels: string[] = []
  const start = new Date('2026-11-06T00:00:00')
  for (let i = 0; i < dailyValues.length; i += 1) {
    const day = new Date(start)
    day.setDate(start.getDate() + i)
    labels.push(`${day.getDate()} ${MONTH_LABELS[day.getMonth()]}`)
  }
  return labels
})()

export const dailySales: ChartPoint[] = dailyValues.map((value, index) => ({
  label: dailyLabels[index],
  value: value * 1000,
}))

export const salesSeries = (range: '7D' | '30D' | '12M'): ChartPoint[] => {
  if (range === '12M') return monthlySales
  if (range === '7D') return dailySales.slice(-7)
  return dailySales
}

export const notifications = [
  {
    id: 'ntf-01',
    title: 'Low stock on 3 products',
    description: 'Sparkling Water, Butter and Croissant Pack are out of stock.',
    time: '12 min ago',
    unread: true,
    tone: 'warning' as const,
  },
  {
    id: 'ntf-02',
    title: 'Payment received',
    description: 'Adaeze Stores paid ₦92,400 by transfer.',
    time: '1 hour ago',
    unread: true,
    tone: 'success' as const,
  },
  {
    id: 'ntf-03',
    title: 'New team member invited',
    description: 'Fatima Yusuf was invited as Staff.',
    time: 'Yesterday',
    unread: false,
    tone: 'info' as const,
  },
]
