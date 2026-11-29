const EMAILJS_ENDPOINT = 'https://api.emailjs.com/api/v1.0/email/send'

/**
 * Construye la petición de EmailJS sin realizar tráfico de red.
 * El envío solo se habilita en el entorno de producción y requiere la clave privada.
 */
export function createEmailJsRequest(environment, templateParams) {
  if (environment.vercelEnvironment !== 'production') {
    throw new Error('El envío de correo está desactivado fuera de producción')
  }

  const { serviceId, templateId, publicKey, privateKey } = environment
  if (![serviceId, templateId, publicKey, privateKey].every(
    value => typeof value === 'string' && value.trim().length > 0,
  )) {
    throw new Error('La configuración privada de EmailJS no está completa')
  }

  if (
    templateParams === null ||
    typeof templateParams !== 'object' ||
    Array.isArray(templateParams)
  ) {
    throw new TypeError('Los parámetros de la plantilla EmailJS no son válidos')
  }

  return {
    url: EMAILJS_ENDPOINT,
    init: {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        service_id: serviceId,
        template_id: templateId,
        user_id: publicKey,
        accessToken: privateKey,
        template_params: templateParams,
      }),
      cache: 'no-store',
    },
  }
}

/**
 * Ejecuta la petición mediante el fetch recibido, lo que permite pruebas sin red.
 */
export async function dispatchEmailJsEmail(environment, templateParams, fetchImplementation = fetch) {
  const request = createEmailJsRequest(environment, templateParams)
  const response = await fetchImplementation(request.url, request.init)

  if (!response.ok) {
    throw new Error(`EmailJS request failed with status ${response.status}`)
  }
}
