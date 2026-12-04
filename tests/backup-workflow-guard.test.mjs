import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const workflow = readFileSync(
  new URL('../.github/workflows/supabase-offsite-backup.yml', import.meta.url),
  'utf8',
)

test('backup workflow is manual-only and locked to the canonical project and EU bucket', () => {
  assert.match(workflow, /workflow_dispatch:/)
  assert.match(workflow, /BACKUP_TO_EU_R2/)
  assert.match(workflow, /qkzmpxyefuqdhyxwfjcw/)
  assert.match(workflow, /neotechzgz-backups-eu/)
  assert.ok(workflow.includes(String.raw`\\.eu\\.r2\\.cloudflarestorage\\.com`))
  assert.match(workflow, /S3_REGION.*auto/)
  assert.match(workflow, /sslmode=require/)
})

test('backup workflow uses Supabase-aware logical dumps and records checksums', () => {
  assert.match(workflow, /supabase db dump --db-url "\$SUPABASE_DB_URL".*--role-only/s)
  assert.match(workflow, /supabase db dump --db-url "\$SUPABASE_DB_URL".*schema\.sql/s)
  assert.match(workflow, /supabase db dump --db-url "\$SUPABASE_DB_URL".*--data-only --use-copy/s)
  assert.match(workflow, /manifest\.json/)
  assert.match(workflow, /sha256/)
  assert.match(workflow, /excludes platform-managed schemas/)
})

test('backup repository is encrypted and retention is project-scoped', () => {
  assert.match(workflow, /RESTIC_PASSWORD:/)
  assert.match(workflow, /restic backup/)
  assert.match(workflow, /restic check/)
  assert.match(workflow, /--tag project-qkzmpxyefuqdhyxwfjcw --keep-daily 7 --keep-weekly 4 --prune/)
})

test('restore drill is isolated and removes decrypted artifacts', () => {
  assert.match(workflow, /supabase start/)
  assert.match(workflow, /supabase stop --no-backup/)
  assert.match(workflow, /session_replication_role = replica/)
  assert.match(workflow, /pg_policies/)
  assert.match(workflow, /trap cleanup_restore EXIT/)
  assert.match(workflow, /rm -rf "\$RUNNER_TEMP\/db-backup"/)
})
