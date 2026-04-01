const BASE_URL = process.env.ARVOR_API_URL
const API_KEY = process.env.ARVOR_API_KEY

if (!BASE_URL || !API_KEY) {
  throw new Error('ARVOR_API_URL and ARVOR_API_KEY are required')
}

export async function arvorFetch(path: string, options?: RequestInit) {
  return fetch(`${BASE_URL}${path}`, {
    ...options,
    cache: 'no-store',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': API_KEY!,
      ...options?.headers,
    },
  })
}
