export interface RateLimitPrefixOptions {
  vercelEnvironment?: string
  nodeEnvironment?: string
  branchRef?: string
}

export function createRateLimitPrefix(options?: RateLimitPrefixOptions): string
