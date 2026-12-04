/**
 * Canonical site URL, with no trailing slash.
 *
 * `NEXT_PUBLIC_SITE_URL` is sometimes configured with a trailing slash in the
 * deployment environment, which leads to double-slash paths (`//blog/kk`) that
 * browsers misread as protocol-relative URLs. Normalise once, here.
 */
export function getSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL || 'https://jeecounsellors.com'
  return raw.replace(/\/+$/, '')
}
