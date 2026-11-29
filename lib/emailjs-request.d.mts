export interface EmailJsEnvironment {
  vercelEnvironment?: string
  serviceId?: string
  templateId?: string
  publicKey?: string
  privateKey?: string
}

export function createEmailJsRequest(
  environment: EmailJsEnvironment,
  templateParams: Record<string, string | number | undefined>,
): { url: string; init: RequestInit }

export function dispatchEmailJsEmail(
  environment: EmailJsEnvironment,
  templateParams: Record<string, string | number | undefined>,
  fetchImplementation?: typeof fetch,
): Promise<void>
