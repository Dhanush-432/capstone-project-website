function firstHeaderValue(value: string | null) {
  return value?.split(',')[0]?.trim() ?? null
}

function addOriginCandidate(origins: Set<string>, protocol: string, host: string | null) {
  if (!host || (protocol !== 'http' && protocol !== 'https')) return

  try {
    const candidate = new URL(`${protocol}://${host}`)
    if (!candidate.username && !candidate.password && candidate.pathname === '/' && !candidate.search && !candidate.hash) {
      origins.add(candidate.origin)
    }
  } catch {
    return
  }
}

export function isSameOriginRequest(request: Request) {
  const originHeader = request.headers.get('origin')
  const fetchSite = request.headers.get('sec-fetch-site')

  if (!originHeader) return fetchSite !== 'cross-site'

  let origin: string
  try {
    origin = new URL(originHeader).origin
  } catch {
    return false
  }

  const requestUrl = new URL(request.url)
  const origins = new Set([requestUrl.origin])
  const forwardedProtocol = firstHeaderValue(request.headers.get('x-forwarded-proto'))
  const protocol = forwardedProtocol ?? requestUrl.protocol.slice(0, -1)

  addOriginCandidate(origins, protocol, firstHeaderValue(request.headers.get('x-forwarded-host')))
  addOriginCandidate(origins, protocol, firstHeaderValue(request.headers.get('host')))

  return origins.has(origin)
}
