import 'server-only';
import { clinic } from '@/content/clinic';
import { composeMessage, type Inquiry } from './inquiry';

const { INQUIRY_WEBHOOK_URL, INQUIRY_WEBHOOK_SECRET, RESEND_API_KEY, INQUIRY_FROM, INQUIRY_TO } = process.env;

/** True when this deployment can send an inquiry by itself. See docs/technical.md. */
export const canDeliver = Boolean(INQUIRY_WEBHOOK_URL || (RESEND_API_KEY && INQUIRY_FROM));

async function post(url: string, token: string | undefined, body: unknown) {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}) },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(8000),
    cache: 'no-store',
  });
  if (!response.ok) throw new Error(`Inquiry delivery answered ${response.status}`);
}

export async function deliver(inquiry: Inquiry): Promise<void> {
  if (INQUIRY_WEBHOOK_URL) {
    await post(INQUIRY_WEBHOOK_URL, INQUIRY_WEBHOOK_SECRET, {
      ...inquiry,
      receivedAt: new Date().toISOString(),
    });
    return;
  }
  await post('https://api.resend.com/emails', RESEND_API_KEY, {
    from: INQUIRY_FROM,
    to: [INQUIRY_TO || clinic.email],
    ...(inquiry.email ? { reply_to: inquiry.email } : {}),
    subject: `Consultation request from ${inquiry.name.replace(/[\r\n]+/g, ' ')}`,
    text: composeMessage(inquiry),
  });
}
