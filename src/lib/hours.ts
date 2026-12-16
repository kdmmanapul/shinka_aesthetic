import { clinic } from '@/content/clinic';

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const { opens, closes, days, timeZone } = clinic.hours;

const clock = (hour: number) => `${hour > 12 ? hour - 12 : hour} ${hour >= 12 ? 'PM' : 'AM'}`;

/** "Open now, until 6 PM" or the next time the doors open, in clinic time. */
export function clinicStatus(now: Date): string {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    weekday: 'long',
    hour: 'numeric',
    hourCycle: 'h23',
  }).formatToParts(now);
  const weekday = DAY_NAMES.indexOf(parts.find((part) => part.type === 'weekday')?.value ?? '');
  const hour = Number(parts.find((part) => part.type === 'hour')?.value ?? 0);
  const worksOn = (day: number) => (days as readonly number[]).includes(day % 7);

  if (worksOn(weekday) && hour >= opens && hour < closes) return `Open now, until ${clock(closes)}`;
  if (worksOn(weekday) && hour < opens) return `Closed now, opens today at ${clock(opens)}`;
  let ahead = 1;
  while (!worksOn(weekday + ahead)) ahead++;
  const day = ahead === 1 ? 'tomorrow' : `on ${DAY_NAMES[(weekday + ahead) % 7]}`;
  return `Closed now, opens ${day} at ${clock(opens)}`;
}
