import 'server-only'
import { dispatchEmailJsEmail } from './emailjs-request.mjs'

type EmailParams = Record<string, string | number | undefined>
type EmailTemplate = 'contact' | 'quote' | 'support' | 'status'

// Cada flujo puede usar una plantilla independiente. Mientras se crean en el panel,
// se conserva la plantilla universal existente como fallback compatible.
const EMAILJS_TEMPLATE_IDS: Record<EmailTemplate, string | undefined> = {
  contact: process.env.EMAILJS_TEMPLATE_CONTACT || process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID,
  quote: process.env.EMAILJS_TEMPLATE_QUOTE || process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID,
  support: process.env.EMAILJS_TEMPLATE_SUPPORT || process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID,
  status: process.env.EMAILJS_TEMPLATE_STATUS || process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID,
}

// Variables usadas: to_email, to_name, reply_to, sender_name, subject,
// client_code, status, service, message y tracking_url.
export async function sendEmail(templateParams: EmailParams, template: EmailTemplate) {
  await dispatchEmailJsEmail({
    vercelEnvironment: process.env.VERCEL_ENV,
    serviceId: process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID,
    templateId: EMAILJS_TEMPLATE_IDS[template],
    publicKey: process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY,
    privateKey: process.env.EMAILJS_PRIVATE_KEY,
  }, templateParams)
}
