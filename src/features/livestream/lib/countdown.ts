export type CountdownParts = {
  days: number
  hours: number
  minutes: number
  seconds: number
  totalMilliseconds: number
}

export function getCountdownParts(targetDate: string, now = new Date()): CountdownParts {
  const targetTime = new Date(targetDate).getTime()
  const difference = Math.max(0, targetTime - now.getTime())

  const totalSeconds = Math.floor(difference / 1000)

  const days = Math.floor(totalSeconds / 86_400)
  const hours = Math.floor((totalSeconds % 86_400) / 3_600)
  const minutes = Math.floor((totalSeconds % 3_600) / 60)
  const seconds = totalSeconds % 60

  return {
    days,
    hours,
    minutes,
    seconds,
    totalMilliseconds: difference,
  }
}
