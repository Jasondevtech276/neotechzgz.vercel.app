import assert from 'node:assert/strict'
import { access, readFile } from 'node:fs/promises'
import test from 'node:test'

const accountPage = await readFile(new URL('../app/account/page.tsx', import.meta.url), 'utf8')\n\nconst accountRoute = await readFile(
  new URL('../app/api/account/route.ts', import.meta.url),
  'utf8',
)

test('la solicitud de supresión queda pendiente de revisión manual', () => {
  assert.match(accountRoute, /deletionStatus: 'pending_manual_review'/)
  assert.match(accountRoute, /manualReviewRequired: true/)
  assert.match(accountRoute, /status: 202/)
  assert.doesNotMatch(accountRoute, /retentionDays/)
})

test('la ruta de purga automática de cuentas ya no existe', async () => {
  await assert.rejects(
    access(new URL('../app/api/cron/purge-accounts/route.ts', import.meta.url)),
  )
})

test('el usuario no recibe una confirmación de supresión completada', () => {
  assert.match(accountRoute, /pending_manual_review/)
  assert.doesNotMatch(accountRoute, /auth\.admin\.deleteUser/)
  assert.doesNotMatch(accountRoute, /anonymize/i)
})

test('la interfaz usa la API y no promete un plazo fijo de supresión', () => {
  assert.match(accountPage, /fetch\('\/api\/account'/)
  assert.match(accountPage, /action: 'delete'/)
  assert.match(accountPage, /revisión manual/)
  assert.doesNotMatch(accountPage, /Conservaremos el registro hasta 60 días/)
})
