const jsonCache = new Map<string, Promise<unknown>>()

function encodeRepoPath(repoPath: string): string {
  return repoPath
    .replace(/^\/+/, '')
    .split('/')
    .map((segment) => encodeURIComponent(segment))
    .join('/')
}

async function fetchFromGitHub<T>(repoPath: string): Promise<T> {
  const owner = import.meta.env.VITE_GITHUB_REPO_OWNER
  const repo = import.meta.env.VITE_GITHUB_REPO_NAME
  const token = import.meta.env.VITE_GITHUB_TOKEN

  const headers: Record<string, string> = {
    Accept: 'application/vnd.github.v3.raw',
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  const encoded = encodeRepoPath(repoPath)
  const response = await fetch(
    `https://api.github.com/repos/${owner}/${repo}/contents/${encoded}`,
    { headers },
  )

  if (!response.ok) {
    throw new Error(`Failed to fetch ${repoPath} (${response.status})`)
  }

  return (await response.json()) as T
}

/**
 * Fetches a JSON file from `my-recipe-data`.
 * - In local `vite` dev, reads directly from `../my-recipe-data` first so uncommitted
 *   recipes and `_meal-prep/` files work immediately, falling back to GitHub API.
 * - In production builds, fetches directly from the GitHub Contents API.
 */
export async function fetchRepoJson<T>(repoPath: string, useCache = true): Promise<T> {
  const normalized = repoPath.replace(/^\/+/, '')
  if (useCache && jsonCache.has(normalized)) {
    return jsonCache.get(normalized) as Promise<T>
  }

  const loader = (async () => {
    if (import.meta.env.DEV) {
      try {
        const localRes = await fetch(`/__local-recipe-data/${encodeRepoPath(normalized)}`)
        if (localRes.ok) {
          return (await localRes.json()) as T
        }
      } catch {
        // Fall through to GitHub API if local dev middleware is unavailable
      }
    }
    return fetchFromGitHub<T>(normalized)
  })()

  if (useCache) {
    jsonCache.set(normalized, loader)
    loader.catch(() => {
      jsonCache.delete(normalized)
    })
  }

  return loader
}
