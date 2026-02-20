export function tryParseJSON(line: string): unknown | null {
  try {
    return JSON.parse(line)
  } catch {
    return null
  }
}

export function generateId(): string {
  return Math.random().toString(36).substring(2, 10)
}
