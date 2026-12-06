export type CalendarDay = {
  date: Date
  key: string
  inMonth: boolean
}

const GRID_DAY_COUNT = 42

export function startOfMonth(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), 1)
}

export function toDateKey(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

export function getMonthGrid(monthStart: Date): CalendarDay[] {
  const firstOfMonth = startOfMonth(monthStart)
  const leadingDays = firstOfMonth.getDay()
  const gridStart = new Date(firstOfMonth.getFullYear(), firstOfMonth.getMonth(), 1 - leadingDays)

  return Array.from({ length: GRID_DAY_COUNT }, (_, index) => {
    const date = new Date(gridStart.getFullYear(), gridStart.getMonth(), gridStart.getDate() + index)
    return {
      date,
      key: toDateKey(date),
      inMonth: date.getMonth() === firstOfMonth.getMonth(),
    }
  })
}
