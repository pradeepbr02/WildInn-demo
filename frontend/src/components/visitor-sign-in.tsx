'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, X } from 'lucide-react';
import { api, ApiError } from '@/lib/api';
import styles from './visitor-sign-in.module.css';

const promptKey = 'wild-inn-sign-in-prompt-seen';
let shownInMemory = false;

function alreadyShown() {
  if (shownInMemory) return true;
  try {
    return sessionStorage.getItem(promptKey) === '1';
  } catch {
    return false;
  }
}

export function VisitorSignIn({ signedOut }: { signedOut?: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [returnTo, setReturnTo] = useState('');

  useEffect(() => {
    if (signedOut === false || alreadyShown()) return;
    const request = new AbortController();
    let timer: ReturnType<typeof setTimeout>;

    function offerSignIn() {
      timer = setTimeout(() => {
        if (alreadyShown() || document.querySelector('dialog[open]')) return;
        const { pathname, search, hash } = window.location;
        setReturnTo(pathname + search + hash);
      }, signedOut === undefined ? 2700 : 1500);
    }

    function checkSession() {
      if (alreadyShown()) return;
      void api('auth/me', { signal: request.signal }).catch((error: unknown) => {
        if (!request.signal.aborted && error instanceof ApiError && error.status === 401) {
          offerSignIn();
        }
      });
    }

    if (signedOut) offerSignIn();
    else if (document.readyState === 'complete') checkSession();
    else window.addEventListener('load', checkSession, { once: true });

    return () => {
      request.abort();
      clearTimeout(timer);
      window.removeEventListener('load', checkSession);
    };
  }, [signedOut]);

  useEffect(() => {
    const element = dialog.current;
    if (!returnTo || signedOut === false || !element || alreadyShown()) return;
    element.showModal();
    shownInMemory = true;
    try {
      sessionStorage.setItem(promptKey, '1');
    } catch {
      // The prompt is still limited to once per client navigation session.
    }
    return () => element.close();
  }, [returnTo, signedOut]);

  function close() {
    dialog.current?.close();
  }

  return (
    <dialog
      ref={dialog}
      className={styles.prompt}
      aria-labelledby="visitor-sign-in-title"
      aria-describedby="visitor-sign-in-copy"
    >
      <button type="button" className={styles.close} aria-label="Dismiss sign-in prompt" onClick={close}>
        <X size={20} />
      </button>
      <h2 id="visitor-sign-in-title">Welcome to Wild Inn.</h2>
      <p id="visitor-sign-in-copy">Sign in to manage your Wildlife Shop orders and saved bag.</p>
      <div className={styles.actions}>
        <Link className={styles.signIn} href={`/account?next=${encodeURIComponent(returnTo)}`} prefetch={false} onClick={close}>
          Sign in <ArrowUpRight size={17} aria-hidden="true" />
        </Link>
        <button type="button" className={styles.browse} onClick={close}>Keep browsing</button>
      </div>
    </dialog>
  );
}
