import { Ratelimit } from '@upstash/ratelimit'
import { Redis } from '@upstash/redis'
import { createRateLimitPrefix } from './rate-limit-prefix.mjs'

const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL
const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN

// Separa producción, desarrollo y ramas Preview sin colisiones por truncamiento.
const limiterPrefix = createRateLimitPrefix({
  vercelEnvironment: process.env.VERCEL_ENV,
  nodeEnvironment: process.env.NODE_ENV,
  branchRef: process.env.VERCEL_GIT_COMMIT_REF,
})

const redis = url && token ? new Redis({ url, token }) : null
const limiter = redis
  ? new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(10, '1 m'),
      analytics: true,
      prefix: limiterPrefix,
    })
  : null

export async function checkRateLimit(key: string) {
  if (!limiter) {
    if (process.env.NODE_ENV === 'production') return { success: false, remaining: 0, reset: Date.now() + 60_000 }
    return { success: true, remaining: 10, reset: 0 }
  }
  try { return await limiter.limit(key) } catch (error) {
    console.error('[rate-limit] Redis limiter failed', { errorName: error instanceof Error ? error.name : 'UnknownError' })
    if (process.env.NODE_ENV === 'production') return { success: false, remaining: 0, reset: Date.now() + 60_000 }
    return { success: true, remaining: 10, reset: 0 }
  }
}
