import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

const route = await readFile(new URL('../app/api/stripe/webhook/route.ts', import.meta.url), 'utf8')

test('Stripe Checkout handles completed and asynchronous outcomes', () => {
  for (const event of [
    'checkout.session.completed',
    'checkout.session.async_payment_succeeded',
    'checkout.session.async_payment_failed',
  ]) {
    assert.ok(route.includes(`'${event}'`), `Missing handler for ${event}`)
  }
  assert.match(route, /status: paymentStatus/)
  assert.match(route, /'pending'/)
  assert.match(route, /'failed'/)
  assert.match(route, /stripe_session_id: session\.id/)
})

test('Stripe subscription lifecycle is synchronized', () => {
  for (const event of [
    'customer.subscription.created',
    'customer.subscription.updated',
    'customer.subscription.deleted',
    'customer.subscription.paused',
    'customer.subscription.resumed',
  ]) {
    assert.ok(route.includes(`'${event}'`), `Missing handler for ${event}`)
  }
  assert.match(route, /subscription_status: subscription\.status/)
})

test('Stripe invoices retain paid and failed lifecycle handling', () => {
  assert.ok(route.includes("event.type === 'invoice.paid'"))
  assert.ok(route.includes("event.type === 'invoice.payment_failed'"))
  assert.match(route, /stripe_invoices/)
})
