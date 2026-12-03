import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

const email = await readFile(new URL('../lib/emailjs.ts', import.meta.url), 'utf8')
const contact = await readFile(new URL('../app/api/contact/route.ts', import.meta.url), 'utf8')
const quotes = await readFile(new URL('../app/api/quotes/route.ts', import.meta.url), 'utf8')
const support = await readFile(new URL('../app/api/support/route.ts', import.meta.url), 'utf8')
const status = await readFile(new URL('../app/api/admin/quotes/route.ts', import.meta.url), 'utf8')

test('los flujos usan dos plantillas compatibles con el plan gratuito de EmailJS', () => {
  assert.match(email, /EMAILJS_TEMPLATE_CONTACT/)
  assert.match(email, /EMAILJS_TEMPLATE_NOTIFICATION/)
  assert.match(email, /NEXT_PUBLIC_EMAILJS_TEMPLATE_ID/)
  assert.match(contact, /sendEmail\([\s\S]*?\}, 'contact'\)/)
  assert.match(quotes, /sendEmail\([\s\S]*?\}, 'notification'\)/)
  assert.match(support, /sendEmail\([\s\S]*?\}, 'notification'\)/)
  assert.match(status, /sendEmail\([\s\S]*?\}, 'notification'\)/)
})

test('la clave privada de EmailJS permanece en el módulo server-only', () => {
  assert.match(email, /^import 'server-only'/)
  assert.match(email, /process\.env\.EMAILJS_PRIVATE_KEY/)
  assert.doesNotMatch(email, /NEXT_PUBLIC_EMAILJS_PRIVATE_KEY/)
})
