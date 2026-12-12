let nextId = 10

export function getNextIdValue(): number {
  return nextId
}

export function setNextIdValue(value: number) {
  nextId = value
}

export function allocateNextId(): number {
  return nextId++
}

export function generateLoreId(): string {
  return `l${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
}
