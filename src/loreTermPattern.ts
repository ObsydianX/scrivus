/** A comma followed by whitespace is equivalent to an ordinary word separator. */
export function loreTermPattern(value: string): string {
  return value.trim().split(/,?\s+/u)
    .map(part => part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
    .join(',?\\s+')
}
