'use server';

import { canDeliver, deliver } from './deliver';
import { composeMessage, inquirySchema } from './inquiry';

const FIELDS = [
  'name',
  'mobile',
  'email',
  'procedure',
  'date',
  'contact',
  'source',
  'message',
  'consent',
] as const;
type Values = Record<(typeof FIELDS)[number], string>;

export type InquiryState =
  | { status: 'idle' }
  | { status: 'invalid'; values: Values; errors: Partial<Record<keyof Values, string>> }
  | { status: 'sent' }
  /** Nothing was sent. The visitor sends the finished message from their own app. */
  | { status: 'handoff'; message: string; failed: boolean };

export async function requestConsultation(_previous: InquiryState, form: FormData): Promise<InquiryState> {
  // People never see this field. Only scripts fill it in.
  if (form.get('website')) return { status: 'sent' };

  const values = Object.fromEntries(
    FIELDS.map((field) => [field, String(form.get(field) ?? '').slice(0, 2000)]),
  ) as Values;
  const parsed = inquirySchema.safeParse(values);
  if (!parsed.success) {
    const errors: Partial<Record<keyof Values, string>> = {};
    for (const issue of parsed.error.issues) errors[issue.path[0] as keyof Values] ??= issue.message;
    return { status: 'invalid', values, errors };
  }

  const message = composeMessage(parsed.data);
  if (!canDeliver) return { status: 'handoff', message, failed: false };
  try {
    await deliver(parsed.data);
    return { status: 'sent' };
  } catch (error) {
    // The reason only. Inquiry details never go to the logs.
    console.error('Inquiry delivery failed:', error instanceof Error ? error.message : 'unknown error');
    return { status: 'handoff', message, failed: true };
  }
}
