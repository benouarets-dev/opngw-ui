/** The values scaled to 0–1 between their minimum and maximum (a flat line sits in the middle). */
export function normalize(data: number[]): number[] {
  if (data.length === 0) return []
  const min = Math.min(...data)
  const max = Math.max(...data)
  if (max === min) return data.map(() => 0.5)
  return data.map((v) => (v - min) / (max - min))
}

export function describe(data: number[]): string {
  if (data.length === 0) return "No data"
  const first = data[0]
  const last = data[data.length - 1]
  const trend = last > first ? "rising" : last < first ? "falling" : "flat"
  return `${data.length} values, ${trend}, last ${last}`
}
