export class PackageImportError extends Error {
  constructor(public reason: 'unsafe-path' | 'too-large' | 'invalid' | 'map-dimensions', message: string, public limit = '1 GiB') {
    super(message)
    this.name = 'PackageImportError'
  }
}
export function packageFailure(type: 'World package' | 'review package' | 'comments package', error: unknown) {
  const reason = error instanceof PackageImportError ? error.reason : 'invalid'
  const limit = (error instanceof PackageImportError ? error.limit : '1 GiB').replace(
    /(\d+)\s*(MiB|GiB)/g,
    (_, amount: string, unit: string) => unit === 'MiB'
      ? `about ${Math.round(Number(amount) * 1024 * 1024 / 1_000_000)} MB`
      : `about ${(Number(amount) * 1024 * 1024 * 1024 / 1_000_000_000).toFixed(2)} GB`,
  )
  const body = reason === 'unsafe-path'
    ? `This ${type} wasn't imported because it contains unsafe file paths. It may be damaged or have been tampered with.`
    : reason === 'too-large'
      ? `This ${type} is too large to import. Scrivus allows up to ${limit} unpacked.`
      : reason === 'map-dimensions'
        ? `This ${type} wasn't imported. ${error instanceof Error ? error.message : 'An Atlas map exceeds the size limit.'}`
        : `This ${type} couldn't be opened because some of its contents aren't valid. It may be damaged or have been tampered with.`
  return { title: 'Import failed', body, kind: 'error' as const, details: error instanceof Error ? error.message : String(error) }
}
