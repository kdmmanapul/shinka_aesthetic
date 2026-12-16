import { z } from 'zod';
import { clinic } from '@/content/clinic';
import { getProcedure } from '@/content/procedures';

/** Today in clinic time, as YYYY-MM-DD. */
export const clinicToday = (now = new Date()) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: clinic.hours.timeZone }).format(now);

const isClinicDay = (date: string) =>
  (clinic.hours.days as readonly number[]).includes(new Date(`${date}T00:00:00Z`).getUTCDay());

const digits = (value: string) => value.replace(/\D/g, '');

export const inquirySchema = z
  .object({
    name: z.string().trim().min(2, 'Enter your full name.').max(120, 'Use 120 characters or fewer.'),
    mobile: z
      .string()
      .trim()
      .max(30, 'Enter a valid mobile number.')
      .refine(
        (value) => digits(value).length >= 10 && digits(value).length <= 15,
        'Enter a valid mobile number, for example 0917 123 4567.',
      ),
    email: z.union([z.literal(''), z.email('Enter a valid email address, for example name@example.com.')]),
    procedure: z
      .string()
      .refine((slug) => slug === '' || Boolean(getProcedure(slug)), 'Choose a procedure from the list.'),
    date: z.union([
      z.literal(''),
      z.iso
        .date('Enter a valid date.')
        .refine((date) => date >= clinicToday(), 'Choose a date from today onwards.')
        .refine(isClinicDay, 'The clinic is closed on Sundays. Choose another day.'),
    ]),
    contact: z.enum(['Phone', 'Email', 'Messenger'], 'Choose how we should reply.'),
    source: z.enum(['', 'Facebook', 'Instagram', 'TikTok', 'Google Search', 'Friend or Family', 'Other']),
    message: z.string().trim().max(1500, 'Use 1,500 characters or fewer.'),
    consent: z.literal('yes', 'Please agree to be contacted so that we can reply.'),
  })
  .refine(({ contact, email }) => contact !== 'Email' || email !== '', {
    path: ['email'],
    message: 'Enter your email address so that we can reply by email.',
  });

export type Inquiry = z.infer<typeof inquirySchema>;

/** The inquiry as the clinic will read it. */
export function composeMessage(inquiry: Inquiry): string {
  const rows: [string, string | undefined][] = [
    ['Name', inquiry.name],
    ['Mobile', inquiry.mobile],
    ['Email', inquiry.email],
    ['Procedure of interest', getProcedure(inquiry.procedure)?.name ?? 'Not sure yet'],
    ['Preferred date', inquiry.date],
    ['Reply by', inquiry.contact],
    ['Heard about SHINKA from', inquiry.source],
    ['Message', inquiry.message],
  ];
  return [
    'Hello SHINKA, I would like to request a consultation.',
    '',
    ...rows.filter(([, value]) => value).map(([label, value]) => `${label}: ${value}`),
  ].join('\n');
}
