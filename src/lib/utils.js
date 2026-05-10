// ── Formatting ───────────────────────────────────────────────
export const fmt = n =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2 }).format(n || 0)

export const mkey = (year, month) =>
  `${year}-${String(month + 1).padStart(2, '0')}`

export const todayStr = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

// ── Week math ────────────────────────────────────────────────
// Always 5 buckets: 1–7 / 8–14 / 15–21 / 22–28 / 29–end
export function getWeeks(year, month) {
  const lastDay = new Date(year, month + 1, 0).getDate()
  const weeks = [
    { num: 1, start: 1,  end: 7,       label: `${monthName(month)} 1–7` },
    { num: 2, start: 8,  end: 14,      label: `${monthName(month)} 8–14` },
    { num: 3, start: 15, end: 21,      label: `${monthName(month)} 15–21` },
    { num: 4, start: 22, end: 28,      label: `${monthName(month)} 22–28` },
    { num: 5, start: 29, end: lastDay, label: `${monthName(month)} 29–${lastDay}` },
  ]
  return weeks.filter(w => w.start <= lastDay)
}

export function dayToWeekNum(day) {
  if (!day) return null
  if (day <= 7)  return 1
  if (day <= 14) return 2
  if (day <= 21) return 3
  if (day <= 28) return 4
  return 5
}

export function dateToWeekNum(dateStr) {
  if (!dateStr) return null
  return dayToWeekNum(new Date(dateStr + 'T12:00:00').getDate())
}

// ── Ivan bi-weekly pay schedule ──────────────────────────────
// Anchor: Wednesday May 7, 2026 — every 14 days forward/backward
const ANCHOR = new Date(2026, 4, 7) // May 7 2026

export function getIvanPayDates(year, month) {
  const dates = []
  const firstDay = new Date(year, month, 1)
  const lastDay  = new Date(year, month + 1, 0)

  // Walk every day in the month, check if it's a pay Wednesday
  for (let d = new Date(firstDay); d <= lastDay; d.setDate(d.getDate() + 1)) {
    if (d.getDay() === 3) { // Wednesday
      const diffDays = Math.round((d - ANCHOR) / 86400000)
      if (diffDays % 14 === 0) {
        dates.push({
          date: new Date(d),
          dateStr: toDateStr(d),
          weekNum: dayToWeekNum(d.getDate()),
        })
      }
    }
  }
  return dates
}

export function toDateStr(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

// ── Helpers ──────────────────────────────────────────────────
export const MONTHS = [
  'January','February','March','April','May','June',
  'July','August','September','October','November','December'
]

export function monthName(m) { return MONTHS[m] }

export const GROUPS      = ['Housing','Transportation','Subscriptions','Debt Payments','Personal']
export const GROUP_ICONS = { Housing:'🏡', Transportation:'🚘', Subscriptions:'📱', 'Debt Payments':'💳', Personal:'🌟' }
export const GROUP_COLORS= { Housing:'#60a5fa', Transportation:'#34d399', Subscriptions:'#a78bfa', 'Debt Payments':'#f87171', Personal:'#fbbf24' }

export const uid = () => Math.random().toString(36).slice(2, 10)
