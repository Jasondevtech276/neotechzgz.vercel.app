import assert from 'node:assert/strict'
import test from 'node:test'
import { createRateLimitPrefix } from '../lib/rate-limit-prefix.mjs'

test('usa un namespace compartido y separado por entorno', () => {
  assert.equal(
    createRateLimitPrefix({ vercelEnvironment: 'production', nodeEnvironment: 'production' }),
    'neotech:api:production:shared',
  )
  assert.equal(
    createRateLimitPrefix({ vercelEnvironment: 'development', nodeEnvironment: 'development' }),
    'neotech:api:development:shared',
  )
})

test('cada rama Preview tiene un namespace propio y determinista', () => {
  const first = createRateLimitPrefix({ vercelEnvironment: 'preview', branchRef: 'feature/login' })
  const second = createRateLimitPrefix({ vercelEnvironment: 'preview', branchRef: 'feature:login' })
  assert.equal(first, createRateLimitPrefix({ vercelEnvironment: 'preview', branchRef: 'feature/login' }))
  assert.notEqual(first, second)
  assert.match(first, /^neotech:api:preview:feature-login-[a-f0-9]{12}$/)
})

test('limita la longitud del namespace aunque la rama sea extensa', () => {
  const prefix = createRateLimitPrefix({
    vercelEnvironment: 'preview',
    branchRef: 'feature/'.padEnd(500, 'x'),
  })
  assert.ok(prefix.length <= 64)
})

test('usa fallback seguro para entorno desconocido y rama ausente', () => {
  assert.equal(
    createRateLimitPrefix({ vercelEnvironment: 'unexpected', nodeEnvironment: 'production' }),
    'neotech:api:production:shared',
  )
  assert.match(
    createRateLimitPrefix({ vercelEnvironment: 'preview' }),
    /^neotech:api:preview:preview-[a-f0-9]{12}$/,
  )
})
