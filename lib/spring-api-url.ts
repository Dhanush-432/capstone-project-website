const SCHEME_PATTERN = /^[a-z][a-z\d+.-]*:\/\//i

export function resolveSpringApiBaseUrl(configuredUrl: string) {
  const value = configuredUrl.trim()
  if (!value) throw new TypeError('Spring API URL is empty')
  if (SCHEME_PATTERN.test(value)) return new URL(value)

  const hostAndPath = value.replace(/^\/\//, '')
  const authority = hostAndPath.split(/[/?#]/, 1)[0] ?? ''
  const hostname = authority
    .replace(/:\d+$/, '')
    .replace(/^\[|\]$/g, '')
    .toLowerCase()
  const isLoopback = ['localhost', '127.0.0.1', '::1'].includes(hostname)

  return new URL(`${isLoopback ? 'http' : 'https'}://${hostAndPath}`)
}
