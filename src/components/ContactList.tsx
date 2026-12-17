import { clinic } from '@/content/clinic';
import { OpenNow } from './layout/OpenNow';

/** Address, hours and every channel the clinic answers. */
export function ContactList({ className = '' }: { className?: string }) {
  const { address, hours, links, phone, email } = clinic;
  return (
    <dl className={`grid gap-x-10 gap-y-7 ${className}`}>
      <div>
        <dt className="contact-label">Clinic</dt>
        <dd>
          <address className="not-italic">
            {address.building}
            <br />
            {address.street}
            <br />
            {address.district}, {address.city}
          </address>
          <a className="text-link" href={links.map} target="_blank" rel="noreferrer">
            Open in Google Maps
          </a>
        </dd>
      </div>
      <div>
        <dt className="contact-label">Hours</dt>
        <dd>
          {hours.display}
          <br />
          <OpenNow />
        </dd>
      </div>
      <div>
        <dt className="contact-label">Call or write</dt>
        <dd>
          <a className="text-link" href={`tel:${phone.e164}`}>
            {phone.display}
          </a>
          <br />
          <a className="text-link" href={`mailto:${email}`}>
            {email}
          </a>
        </dd>
      </div>
      <div>
        <dt className="contact-label">Message</dt>
        <dd>
          <a className="text-link" href={links.whatsapp} target="_blank" rel="noreferrer">
            WhatsApp
          </a>
          <br />
          <a className="text-link" href={links.messenger} target="_blank" rel="noreferrer">
            Messenger
          </a>
        </dd>
      </div>
    </dl>
  );
}
