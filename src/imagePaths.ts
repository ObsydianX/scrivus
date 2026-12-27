export function isProjectImagePath(path: string): boolean {
  return /^(?:lorebook|atlas)\/images\/[a-z\d_. -]+\.(?:png|jpe?g|gif|webp|bmp|avif)$/i.test(path)
    && !path.split('/').includes('..')
}

export function isCoverImagePath(path: string): boolean {
  return /^cover\/[a-z\d_. -]+\.(?:png|jpe?g|gif|webp)$/i.test(path)
}
