const BASE_URL = process.env.GUETRO_API_URL
const API_KEY = process.env.GUETRO_API_KEY

if (!BASE_URL || !API_KEY) {
  throw new Error('GUETRO_API_URL and GUETRO_API_KEY are required')
}

export async function guetroFetch(path: string, options?: RequestInit) {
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
