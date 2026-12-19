'use client';

import { useId, useState, type FormEvent } from 'react';
import { ArrowRight } from 'lucide-react';

export function StoreNewsletter() {
  const emailId = useId();
  const [state, setState] = useState<'idle' | 'sending' | 'saved' | 'failed'>('idle');

  async function subscribe(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state === 'sending' || state === 'saved') return;
    const email = new FormData(event.currentTarget).get('email');
    setState('sending');

    try {
      const response = await fetch('/api/store/newsletter/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      setState(response.ok ? 'saved' : 'failed');
    } catch {
      setState('failed');
    }
  }

  return (
    <form className="ri-footer-newsletter" onSubmit={subscribe} aria-busy={state === 'sending'}>
      <label htmlFor={emailId}>Get collection and conservation updates</label>
      <div>
        <input id={emailId} name="email" type="email" autoComplete="email" placeholder="Email address"
          maxLength={254} required readOnly={state === 'sending' || state === 'saved'} />
        <button type="submit" disabled={state === 'sending' || state === 'saved'}>
          Subscribe <ArrowRight size={16} aria-hidden="true" />
        </button>
      </div>
      <small role="status">
        {state === 'sending' && 'Saving your email…'}
        {state === 'saved' && 'Your email is on the list.'}
        {state === 'failed' && 'Signup could not be saved. Please try again.'}
      </small>
    </form>
  );
}
