import assert from 'node:assert/strict'
import { access, readFile } from 'node:fs/promises'
import test from 'node:test'

test('no existe la ruta de purga ni una dependencia de CRON_SECRET', async () => {
  await assert.rejects(
    access(new URL('../app/api/cron/purge-accounts/route.ts', import.meta.url)),
  )
  const accountRoute = await readFile(new URL('../app/api/account/route.ts', import.meta.url), 'utf8')
  assert.doesNotMatch(accountRoute, /CRON_SECRET/)
  assert.doesNotMatch(accountRoute, /retentionDays/)
})

test('Vercel no programa tareas de borrado', async () => {
  const config = await readFile(new URL('../vercel.json', import.meta.url), 'utf8')
  assert.doesNotMatch(config, /"crons"\s*:/)
})
