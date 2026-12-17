'use client';

import { type ReactNode, startTransition, useActionState, useEffect, useRef, useState } from 'react';
import { clinic } from '@/content/clinic';
import { getProcedure, groups, proceduresIn } from '@/content/procedures';
import { type InquiryState, requestConsultation } from './actions';

const SOURCES = ['Facebook', 'Instagram', 'TikTok', 'Google Search', 'Friend or Family', 'Other'];
const CHANNELS = ['Phone', 'Email', 'Messenger'];

interface FieldProps {
  name: string;
  label: string;
  hint?: string;
  error?: string;
  optional?: boolean;
  className?: string;
  children: (props: {
    id: string;
    name: string;
    'aria-invalid'?: true;
    'aria-describedby'?: string;
  }) => ReactNode;
}

function Field({ name, label, hint, error, optional, className = '', children }: FieldProps) {
  const id = `inquiry-${name}`;
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ');
  return (
    <div className={`field ${className}`}>
      <label htmlFor={id}>
        {label}
        {optional ? <span className="font-normal text-soft"> (optional)</span> : null}
      </label>
      {hint ? (
        <p id={`${id}-hint`} className="text-soft">
          {hint}
        </p>
      ) : null}
      {children({
        id,
        name,
        ...(error ? { 'aria-invalid': true } : {}),
        ...(describedBy ? { 'aria-describedby': describedBy } : {}),
      })}
      {error ? (
        <p id={`${id}-error`} className="field-error">
          {error}
        </p>
      ) : null}
    </div>
  );
}

/** `delivers` is false until the clinic connects an inbox, and the form says so instead of pretending. */
export function InquiryForm({ delivers }: { delivers: boolean }) {
  const [state, submit, pending] = useActionState<InquiryState, FormData>(requestConsultation, {
    status: 'idle',
  });
  const [editing, setEditing] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const outcome = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const select = form.current?.elements.namedItem('procedure');
    const slug = new URLSearchParams(window.location.search).get('procedure');
    if (slug && getProcedure(slug) && select instanceof HTMLSelectElement) select.value = slug;
  }, []);

  useEffect(() => {
    if (state.status === 'invalid') form.current?.querySelector<HTMLElement>('[aria-invalid]')?.focus();
    else if (state.status !== 'idle') outcome.current?.focus();
  }, [state]);

  const finished = !editing && (state.status === 'sent' || state.status === 'handoff');
  const values = state.status === 'invalid' ? state.values : undefined;
  const errors = state.status === 'invalid' ? state.errors : {};

  return (
    <>
      {finished ? (
        <div>
          <h2 ref={outcome} tabIndex={-1} className="font-display text-heading outline-none">
            {state.status === 'sent' ? 'Your request is with us.' : 'One last step.'}
          </h2>
          {state.status === 'sent' ? (
            <p className="mt-5 max-w-[30em] text-lead">
              The clinic will reply to arrange your consultation. For anything urgent, call{' '}
              <a className="text-link" href={`tel:${clinic.phone.e164}`}>
                {clinic.phone.display}
              </a>
              .
            </p>
          ) : (
            <Handoff message={state.message} failed={state.failed} onEdit={() => setEditing(true)} />
          )}
        </div>
      ) : null}

      <form
        ref={form}
        action={submit}
        hidden={finished}
        noValidate
        onSubmit={(event) => {
          // Submitting by hand keeps what was typed. React clears a form after its action.
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          setEditing(false);
          startTransition(() => submit(data));
        }}
        className="grid gap-x-10 gap-y-8 sm:grid-cols-2"
      >
        <Field name="name" label="Full name" error={errors.name}>
          {(props) => <input {...props} autoComplete="name" required defaultValue={values?.name} />}
        </Field>
        <Field name="mobile" label="Mobile number" error={errors.mobile}>
          {(props) => (
            <input {...props} type="tel" autoComplete="tel" required defaultValue={values?.mobile} />
          )}
        </Field>
        <Field name="email" label="Email" optional error={errors.email}>
          {(props) => <input {...props} type="email" autoComplete="email" defaultValue={values?.email} />}
        </Field>
        <Field name="procedure" label="Procedure of interest" error={errors.procedure}>
          {(props) => (
            <select {...props} defaultValue={values?.procedure ?? ''}>
              <option value="">I’m not sure yet</option>
              {groups.map((group) => (
                <optgroup key={group.id} label={group.title}>
                  {proceduresIn(group.id).map(({ slug, name }) => (
                    <option key={slug} value={slug}>
                      {name}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          )}
        </Field>
        <Field name="date" label="Preferred consultation date" optional error={errors.date}>
          {(props) => <input {...props} type="date" defaultValue={values?.date} />}
        </Field>
        <Field name="source" label="How did you hear about us?" optional>
          {(props) => (
            <select {...props} defaultValue={values?.source ?? ''}>
              <option value="">Choose one</option>
              {SOURCES.map((source) => (
                <option key={source}>{source}</option>
              ))}
            </select>
          )}
        </Field>
        <fieldset className="field sm:col-span-2">
          <legend>How should we reply?</legend>
          <div className="flex flex-wrap gap-x-8">
            {CHANNELS.map((channel) => (
              <label key={channel} className="choice !font-normal">
                <input
                  type="radio"
                  name="contact"
                  value={channel}
                  defaultChecked={(values?.contact || 'Phone') === channel}
                />
                {channel}
              </label>
            ))}
          </div>
        </fieldset>
        <Field
          name="message"
          label="What would you like to improve?"
          hint="Please keep medical history and photos for your consultation."
          optional
          error={errors.message}
          className="sm:col-span-2"
        >
          {(props) => <textarea {...props} rows={4} maxLength={1500} defaultValue={values?.message} />}
        </Field>

        <div className="absolute -left-[9999px]" aria-hidden="true">
          <label>
            Leave this empty
            <input name="website" tabIndex={-1} autoComplete="off" />
          </label>
        </div>

        <div className="field sm:col-span-2">
          <label className="choice !items-start !font-normal">
            <input
              type="checkbox"
              name="consent"
              value="yes"
              required
              defaultChecked={values?.consent === 'yes'}
              className="mt-1 shrink-0"
              {...(errors.consent
                ? { 'aria-invalid': true, 'aria-describedby': 'inquiry-consent-error' }
                : {})}
            />
            I agree that SHINKA may use these details to contact me about my consultation.
          </label>
          {errors.consent ? (
            <p id="inquiry-consent-error" className="field-error">
              {errors.consent}
            </p>
          ) : null}
        </div>

        <div className="sm:col-span-2">
          <button type="submit" className="button" disabled={pending}>
            {delivers ? (pending ? 'Sending' : 'Send request') : pending ? 'Preparing' : 'Prepare my request'}
          </button>
          {delivers ? null : (
            <p className="mt-4 text-soft">You’ll review it, then send it by WhatsApp or email.</p>
          )}
        </div>
      </form>
    </>
  );
}

function Handoff({ message, failed, onEdit }: { message: string; failed: boolean; onEdit: () => void }) {
  const [copied, setCopied] = useState(false);
  return (
    <>
      <p className="mt-5 max-w-[30em] text-lead">
        {failed ? 'We could not send this from here. ' : ''}Your message is ready but has not been sent yet.
        Choose how to send it to the clinic.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <a
          className="button"
          target="_blank"
          rel="noreferrer"
          href={`${clinic.links.whatsapp}?text=${encodeURIComponent(message)}`}
        >
          Send by WhatsApp
        </a>
        <a
          className="button button-quiet"
          href={`mailto:${clinic.email}?subject=${encodeURIComponent('Consultation request')}&body=${encodeURIComponent(message)}`}
        >
          Send by email
        </a>
      </div>
      <p className="mt-6">
        On Messenger,{' '}
        <button
          type="button"
          className="text-link"
          onClick={async () => {
            await navigator.clipboard.writeText(message);
            setCopied(true);
          }}
        >
          copy the message
        </button>{' '}
        and{' '}
        <a className="text-link" href={clinic.links.messenger} target="_blank" rel="noreferrer">
          open the chat
        </a>
        . <span role="status">{copied ? 'Copied.' : ''}</span>
      </p>
      <blockquote className="mt-10 border-t border-ink/25 pt-6 whitespace-pre-line">{message}</blockquote>
      <button type="button" className="text-link mt-6 min-h-11" onClick={onEdit}>
        Change the details
      </button>
    </>
  );
}
