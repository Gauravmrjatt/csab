export function getMediaUrl(media: any): string {
  if (!media) return ''
  // A bare document ID cannot be turned into a URL without a fetch; returning
  // it makes next/image try to optimise a path like "6ae741..." and 400.
  if (typeof media === 'string') return ''
  return media.url || ''
}

export function getMediaAlt(media: any, fallback = ''): string {
  if (!media) return fallback
  if (typeof media === 'string') return fallback
  return media.alt || fallback
}

export function getMediaSizes(media: any) {
  return {
    url: media?.url || '',
    width: media?.width || 0,
    height: media?.height || 0,
  }
}
