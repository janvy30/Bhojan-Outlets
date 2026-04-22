export function formatDate(date: string) {
  const d = new Date(date)

  if (isNaN(d.getTime())) return "-"

  return d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  })
}

/**
 *   CLEAN LAST ACTIVE FORMATTER
 * - Always shows relative time
 * - No vague text like "Just now"
 * - Consistent units: sec → min → hr → days
 */
export function formatLastActive(date: string) {
  if (!date) return "-"

  const last = new Date(date)
  const now = new Date()

  if (isNaN(last.getTime())) return "-"

  const diffSeconds = Math.floor((now.getTime() - last.getTime()) / 1000)

  //   seconds
  if (diffSeconds < 60) {
    return `${diffSeconds} sec`
  }

  //   minutes
  const minutes = Math.floor(diffSeconds / 60)
  if (minutes < 60) {
    return `${minutes} min`
  }

  //   hours
  const hours = Math.floor(minutes / 60)
  if (hours < 24) {
    return `${hours} hr`
  }

  //   days
  const days = Math.floor(hours / 24)
  return `${days} days`
}