import type { State } from '@/store/store'
import type { Distribution, Volunteer } from '@/types'

export function unitsByCategory(state: State, ds: Distribution[], onlyCategory?: string) {
  return state.categories
    .filter((c) => !onlyCategory || c === onlyCategory)
    .map((c) => ({
      label: c,
      value: ds.reduce((s, d) => s + d.items.reduce((t, x) => t + (state.items.find((i) => i.id === x.itemId)?.category === c ? x.qty : 0), 0), 0),
    }))
}

export const itemOf = (state: State, id: string) => state.items.find((i) => i.id === id)

export function nextCode(state: State) {
  const max = state.distributions.reduce((m, d) => Math.max(m, Number(d.code.replace(/\D/g, '')) || 0), 0)
  return `DST-${String(max + 1).padStart(3, '0')}`
}

export const weekday = (date: string) => (['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const)[new Date(date + 'T00:00:00').getDay()]

function timeInMinutes(value: string) {
  const match = /^(\d{2}):(\d{2})$/.exec(value)
  if (!match) return null
  const hours = Number(match[1])
  const minutes = Number(match[2])
  if (hours > 23 || minutes > 59) return null
  return hours * 60 + minutes
}

export function isAvailableForDistribution(volunteer: Volunteer, distribution: Distribution) {
  const slot = volunteer.availability[weekday(distribution.date)]
  if (!slot) return false
  const [availableFrom, availableTo] = slot.split('–')
  if (!availableFrom || !availableTo) return false
  const availableStart = timeInMinutes(availableFrom)
  const availableEnd = timeInMinutes(availableTo)
  const activityStart = timeInMinutes(distribution.startTime)
  const activityEnd = timeInMinutes(distribution.endTime)
  if (availableStart === null || availableEnd === null || activityStart === null || activityEnd === null) return false
  return availableStart < activityEnd && availableEnd > activityStart
}
