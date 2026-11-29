import assert from 'node:assert/strict'
import test from 'node:test'
import { createEmailJsRequest, dispatchEmailJsEmail } from '../lib/emailjs-request.mjs'

const validEnvironment = {
  vercelEnvironment: 'production',
  serviceId: 'service_test',
  templateId: 'template_test',
  publicKey: 'public_test',
  privateKey: 'private_test',
}

test('bloquea cualquier entorno que no sea producción', () => {
  for (const environment of ['preview', 'development', undefined, 'staging']) {
    assert.throws(
      () => createEmailJsRequest({ ...validEnvironment, vercelEnvironment: environment }, {}),
      /desactivado fuera de producción/,
    )
  }
})

test('exige todos los identificadores y la clave privada', () => {
  for (const field of ['serviceId', 'templateId', 'publicKey', 'privateKey']) {
    assert.throws(
      () => createEmailJsRequest({ ...validEnvironment, [field]: '   ' }, {}),
      /configuración privada/,
    )
  }
})

test('construye petición POST sin enviar tráfico de red', () => {
  const params = { to_email: 'test@example.invalid', subject: 'Prueba' }
  const request = createEmailJsRequest(validEnvironment, params)
  const payload = JSON.parse(request.init.body)

  assert.equal(request.url, 'https://api.emailjs.com/api/v1.0/email/send')
  assert.equal(request.init.method, 'POST')
  assert.equal(request.init.cache, 'no-store')
  assert.equal(payload.service_id, validEnvironment.serviceId)
  assert.equal(payload.template_id, validEnvironment.templateId)
  assert.equal(payload.user_id, validEnvironment.publicKey)
  assert.equal(payload.accessToken, validEnvironment.privateKey)
  assert.deepEqual(payload.template_params, params)
})

test('rechaza parámetros que no sean un objeto de plantilla', () => {
  for (const params of [null, [], 'invalid', 42]) {
    assert.throws(
      () => createEmailJsRequest(validEnvironment, params),
      /parámetros de la plantilla/,
    )
  }
})

test('dispatch realiza exactamente una petición cuando la configuración es válida', async () => {
  const calls = []
  await dispatchEmailJsEmail(
    validEnvironment,
    { subject: 'Prueba' },
    async (url, init) => {
      calls.push({ url, init })
      return { ok: true, status: 200 }
    },
  )
  assert.equal(calls.length, 1)
  assert.equal(calls[0].url, 'https://api.emailjs.com/api/v1.0/email/send')
})

test('dispatch no llama al transporte si falla la validación', async () => {
  let called = false
  await assert.rejects(
    dispatchEmailJsEmail(
      { ...validEnvironment, vercelEnvironment: 'preview' },
      {},
      async () => { called = true; return { ok: true, status: 200 } },
    ),
    /desactivado fuera de producción/,
  )
  assert.equal(called, false)
})

test('dispatch propaga el estado HTTP sin incluir datos sensibles', async () => {
  await assert.rejects(
    dispatchEmailJsEmail(
      validEnvironment,
      {},
      async () => ({ ok: false, status: 429 }),
    ),
    /^Error: EmailJS request failed with status 429$/,
  )
})
