'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  createPaymentOrder,
  verifyPayment,
  getUnlockStatus,
  completeTestPayment,
  type UnlockStatus,
} from '../lib/api';
import styles from './unlock-wallpaper.module.css';

// Razorpay Checkout.js global (loaded on demand).
declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
      on: (event: string, cb: (response: Record<string, string>) => void) => void;
    };
  }
}

const RAZORPAY_CHECKOUT_URL = 'https://checkout.razorpay.com/v1/checkout.js';

/**
 * "Unlock Custom Wallpaper & Shlok" card shown on the kundli results page.
 *
 * Locked state → a plain "Pay ₹99/- to unlock the shlok that can solve your
 * problem" call to action (no file name or content revealed). On success the
 * signature is verified, the unlock status is re-fetched, and `onUnlocked` is
 * fired so the surrounding card list can reveal full playback + content.
 */
export default function UnlockWallpaper({
  kundliId,
  shlokId,
  userId,
  onUnlocked,
}: {
  kundliId?: string;
  shlokId?: string;
  /** The customer, so the payment can be matched by the WhatsApp "PAID" reply. */
  userId?: string;
  onUnlocked?: () => void;
}) {
  const [status, setStatus] = useState<UnlockStatus | null>(null);
  const [checking, setChecking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const loaderRef = useRef<HTMLScriptElement | null>(null);

  // TEST ONLY: clicking "Pay" records a paid unlock without a gateway, so the
  // post-payment full-audio flow can be verified end to end (e.g. with a BSP).
  const fakePayment = process.env.NEXT_PUBLIC_FAKE_PAYMENT === 'true';

  // On mount, check whether this kundli is already unlocked.
  useEffect(() => {
    if (!kundliId) return;
    let cancelled = false;
    getUnlockStatus(kundliId)
      .then((s) => {
        if (!cancelled) {
          setStatus(s);
          if (s.unlocked) onUnlocked?.();
        }
      })
      .catch(() => {
        /* locked by default */
      });
    return () => {
      cancelled = true;
    };
  }, [kundliId, onUnlocked]);

  const loadRazorpay = useCallback(
    () =>
      new Promise<void>((resolve, reject) => {
        if (window.Razorpay) return resolve();
        loaderRef.current = document.createElement('script');
        loaderRef.current.src = RAZORPAY_CHECKOUT_URL;
        loaderRef.current.onload = () => resolve();
        loaderRef.current.onerror = () => reject(new Error('Unable to load payment gateway'));
        document.body.appendChild(loaderRef.current);
      }),
    [],
  );

  const unlock = useCallback(async () => {
    if (!kundliId || !shlokId) return;
    setBusy(true);
    setError(null);
    try {
      if (fakePayment) {
        await completeTestPayment({
          kundli_id: kundliId,
          shlok_id: shlokId,
          user_id: userId,
        });
        const s = await getUnlockStatus(kundliId);
        setStatus(s);
        if (s.unlocked) onUnlocked?.();
        return;
      }

      setChecking(true);
      await loadRazorpay();
      const order = await createPaymentOrder({
        kundli_id: kundliId,
        shlok_id: shlokId,
        user_id: userId,
      });
      setChecking(false);

      const rzp = new window.Razorpay!({
        key: order.key_id,
        amount: order.amount_in_paise,
        currency: order.currency,
        order_id: order.order_id,
        name: 'Swaha Slok',
        description: 'Customized Wallpaper & Shlok',
        handler: async (response: Record<string, string>) => {
          try {
            await verifyPayment({
              razorpay_order_id: order.order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            const s = await getUnlockStatus(kundliId);
            setStatus(s);
            if (s.unlocked) onUnlocked?.();
          } catch (e) {
            setError(e instanceof Error ? e.message : 'Payment could not be confirmed');
          }
        },
      });
      rzp.on('payment.failed', () => {
        setError('Payment failed. Please try again.');
      });
      rzp.open();
    } catch (e) {
      setChecking(false);
      setError(e instanceof Error ? e.message : 'Unable to start payment');
    } finally {
      setBusy(false);
    }
  }, [kundliId, shlokId, userId, loadRazorpay, onUnlocked]);

  const unlocked = status?.unlocked === true;

  return (
    <div className={styles.card}>
      <h3 className={styles.heading}>Custom Wallpaper &amp; Shlok</h3>

      {!status && !checking && (
        <p className={styles.note}>Checking unlock status…</p>
      )}

      {!unlocked && (
        <div className={styles.locked}>
          <p className={styles.note}>
            Get a personalized wallpaper with the shlok that can solve your
            problem.
          </p>
          <button
            type="button"
            className={styles.cta}
            onClick={unlock}
            disabled={busy || !kundliId || !shlokId}
          >
            {busy
              ? checking
                ? 'Starting payment…'
                : 'Redirecting…'
              : 'Pay ₹99/- to unlock the shlok that can solve your problem'}
          </button>
        </div>
      )}

      {unlocked && status?.shlok && (
        <div className={styles.unlocked}>
          <p className={styles.success}>🎉 Unlocked! Your wallpaper &amp; shlok are ready.</p>
          <a
            className={styles.download}
            href="path/to/wallpaper.jpg" // replace with the real generated wallpaper URL
            download
          >
            Download Wallpaper
          </a>
        </div>
      )}

      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}