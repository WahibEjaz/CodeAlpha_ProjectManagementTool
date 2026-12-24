// Due dates are days without a time, saved as 2026-12-31

const pad = number => String(number).padStart(2, '0')
const toDay = date => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`

export function dayFromNow(days) {
  const date = new Date()
  date.setDate(date.getDate() + days)
  return toDay(date)
}

export const isOverdue = task => Boolean(task.dueDate) && task.column !== 'Done' && task.dueDate < dayFromNow(0)

export function dueText(task) {
  if (task.dueDate === dayFromNow(0)) return 'Today'
  if (task.dueDate === dayFromNow(1)) return 'Tomorrow'
  const [year, month, day] = task.dueDate.split('-').map(Number)
  const text = new Date(year, month - 1, day).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', ...(year !== new Date().getFullYear() && { year: 'numeric' }) })
  return isOverdue(task) ? `${text}, overdue` : text
}
