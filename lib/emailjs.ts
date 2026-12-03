import 'server-only'
import { dispatchEmailJsEmail } from './emailjs-request.mjs'

type EmailParams = Record<string, string | number | undefined>
type EmailTemplate = 'contact' | 'notification'

// El plan gratuito de EmailJS permite dos plantillas. La segunda cubre
// confirmaciones de presupuesto, tickets y cambios de estado mediante variables opcionales.
const EMAILJS_TEMPLATE_IDS: Record<EmailTemplate, string | undefined> = {
  contact: process.env.EMAILJS_TEMPLATE_CONTACT || process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID,
  notification: process.env.EMAILJS_TEMPLATE_NOTIFICATION || process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID,
}

// Variables disponibles: to_email, to_name, reply_to, sender_name, subject,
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
