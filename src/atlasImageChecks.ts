import { ATLAS_MAX_SIDE, ATLAS_WARNING_MEGAPIXELS } from './constants'
import { PackageImportError } from './packageErrors'

export async function imageDimensions(bytes: Uint8Array): Promise<{ width: number; height: number }> {
  const url = URL.createObjectURL(new Blob([new Uint8Array(bytes)]))
  try {
    return await new Promise((resolve, reject) => {
      const image = new Image()
      image.onload = () => resolve({ width: image.naturalWidth, height: image.naturalHeight })
      image.onerror = () => reject(new Error('The map image could not be loaded'))
      image.src = url
    })
  } finally { URL.revokeObjectURL(url) }
}
export function checkAtlasDimensions(width: number, height: number) {
  if (!Number.isSafeInteger(width) || !Number.isSafeInteger(height) || width <= 0 || height <= 0) throw new Error('Invalid map image dimensions')
  if (width > ATLAS_MAX_SIDE || height > ATLAS_MAX_SIDE) throw new PackageImportError('map-dimensions', `Atlas maps are limited to ${ATLAS_MAX_SIDE.toLocaleString()} pixels per side. This map is ${width.toLocaleString()} × ${height.toLocaleString()} pixels.`)
  return { width, height, megapixels: width * height / 1_000_000, overWarningThreshold: width * height / 1_000_000 > ATLAS_WARNING_MEGAPIXELS }
}
