import 'server-only'
import { createEmailJsRequest } from './emailjs-request.mjs'

type EmailParams = Record<string, string | number | undefined>

// Variables compartidas por las plantillas de contacto y confirmación: to_email, to_name, reply_to, sender_name, subject, client_code, status, service, message, tracking_url.

export async function sendEmail(templateParams: EmailParams) {
  const request = createEmailJsRequest({
    vercelEnvironment: process.env.VERCEL_ENV,
    serviceId: process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID,
    templateId: process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID,
    publicKey: process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY,
    privateKey: process.env.EMAILJS_PRIVATE_KEY,
  }, templateParams)

  const response = await fetch(request.url, request.init)

  if (!response.ok) {
    throw new Error(`EmailJS request failed with status ${response.status}`)
  }
}
