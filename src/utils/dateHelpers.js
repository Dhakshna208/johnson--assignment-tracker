import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'
import duration from 'dayjs/plugin/duration'

dayjs.extend(relativeTime)
dayjs.extend(duration)

export function formatDateTime(date) {
  return dayjs(date).format('MMM D, YYYY h:mm A')
}

export function formatDate(date) {
  return dayjs(date).format('MMM D, YYYY')
}

export function formatTime(date) {
  return dayjs(date).format('h:mm A')
}

export function getTimeRemaining(deadline) {
  const now = dayjs()
  const end = dayjs(deadline)
  const diff = end.diff(now)

  if (diff <= 0) {
    return { expired: true, text: 'Deadline passed' }
  }

  const duration = dayjs.duration(diff)
  const days = Math.floor(duration.asDays())
  const hours = duration.hours()
  const minutes = duration.minutes()

  let parts = []
  if (days > 0) parts.push(`${days}d`)
  if (hours > 0) parts.push(`${hours}h`)
  if (minutes > 0) parts.push(`${minutes}m`)
  if (parts.length === 0) parts.push('Less than 1m')

  return {
    expired: false,
    text: parts.join(' '),
    days,
    hours,
    minutes,
    totalMinutes: duration.asMinutes()
  }
}

export function isOverdue(deadline) {
  return dayjs(deadline).isBefore(dayjs())
}

export function isDueSoon(deadline, hours = 24) {
  const now = dayjs()
  const end = dayjs(deadline)
  const diff = end.diff(now, 'hour')
  return diff > 0 && diff <= hours
}

export function getDeadlineStatus(deadline) {
  if (isOverdue(deadline)) {
    return 'overdue'
  }
  if (isDueSoon(deadline, 24)) {
    return 'due-soon'
  }
  return 'on-track'
}
