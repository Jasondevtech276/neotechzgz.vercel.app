import { createHash } from 'node:crypto'

const ENVIRONMENTS = new Set(['production', 'preview', 'development'])

/**
 * Construye un namespace estable y acotado para los contadores de rate limit.
 * Cada rama Preview obtiene una huella SHA-256 para evitar colisiones por sanitización.
 */
export function createRateLimitPrefix({
  vercelEnvironment,
  nodeEnvironment,
  branchRef,
} = {}) {
  const environment = ENVIRONMENTS.has(vercelEnvironment)
    ? vercelEnvironment
    : nodeEnvironment === 'production'
      ? 'production'
      : 'development'

  if (environment !== 'preview') {
    return `neotech:api:${environment}:shared`
  }

  const branch = typeof branchRef === 'string' && branchRef.trim()
    ? branchRef.trim()
    : 'preview'
  const slug = branch
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 31) || 'preview'
  const fingerprint = createHash('sha256').update(branch).digest('hex').slice(0, 12)

  return `neotech:api:preview:${slug}-${fingerprint}`
}
