'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import type { ReviewsResponse } from '@swaha/contracts';
import { useI18n } from '../app/providers';
import { createReview, getReviews } from '../lib/api';
import { StarRating } from './star-rating';
import styles from './reviews-section.module.css';

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean).slice(0, 2);
  const letters = parts.map((p) => p.charAt(0).toUpperCase()).join('');
  return letters || '?';
}

function formatMonth(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString(undefined, { month: 'short', year: 'numeric' });
}

export function ReviewsSection() {
  const { t } = useI18n();

  const [data, setData] = useState<ReviewsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  const [name, setName] = useState('');
  const [city, setCity] = useState('');
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    setLoadError(false);
    getReviews()
      .then(setData)
      .catch(() => setLoadError(true))
      .finally(() => setLoading(false));
  }, []);

  useEffect(load, [load]);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || comment.trim().length < 4) {
      setFormError(t.reviews.required);
      return;
    }
    if (rating < 1) {
      setFormError(t.reviews.needRating);
      return;
    }
    setFormError(null);
    setSubmitting(true);
    try {
      await createReview({
        name: name.trim(),
        city: city.trim() || undefined,
        rating,
        comment: comment.trim(),
      });
      setSubmitted(true);
      setName('');
      setCity('');
      setRating(0);
      setComment('');
    } catch (err) {
      setFormError(err instanceof Error ? err.message : t.reviews.error);
    } finally {
      setSubmitting(false);
    }
  };

  const reviews = data?.reviews ?? [];

  return (
    <section id="reviews" className={styles.section} aria-labelledby="reviews-title">
      <div className={styles.head}>
        <h2 id="reviews-title">{t.reviews.title}</h2>
        <p className={styles.lead}>{t.reviews.subtitle}</p>

        {data && data.count > 0 && (
          <p className={styles.summary}>
            <span className={styles.average}>
              {data.average_rating.toFixed(1)}
            </span>
            <StarRating
              value={Math.round(data.average_rating)}
              readOnly
              label={t.reviews.averageLabel}
              outOf={t.reviews.ratingOutOf}
            />
            <span>
              {data.count} {t.reviews.countLabel}
            </span>
          </p>
        )}
      </div>

      <div className={styles.layout}>
        <div className={styles.listWrap}>
          {loading && <p className={styles.muted}>{t.reviews.loading}</p>}

          {!loading && loadError && (
            <div>
              <p className={styles.error} role="alert">
                {t.reviews.error}
              </p>
              <button type="button" className="btn btn--secondary" onClick={load}>
                {t.common.retry}
              </button>
            </div>
          )}

          {!loading && !loadError && reviews.length === 0 && (
            <p className={styles.muted}>{t.reviews.empty}</p>
          )}

          {!loading && !loadError && reviews.length > 0 && (
            <ul className={styles.list}>
              {reviews.map((review) => (
                <li key={review.id} className={styles.card}>
                  <div className={styles.headRow}>
                    <span className={styles.avatar} aria-hidden="true">
                      {initials(review.name)}
                    </span>
                    <span className={styles.who}>
                      <span className={styles.whoName}>{review.name}</span>
                      <span className={styles.whoMeta}>
                        {review.city ? `${review.city} · ` : ''}
                        {formatMonth(review.created_at)}
                      </span>
                    </span>
                  </div>
                  <StarRating
                    value={review.rating}
                    readOnly
                    label={t.reviews.ratingLabel}
                    outOf={t.reviews.ratingOutOf}
                  />
                  <p className={styles.comment}>{review.comment}</p>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className={styles.formWrap}>
          {submitted ? (
            <div className={styles.success} role="status">
              <h3>{t.reviews.successTitle}</h3>
              <p>{t.reviews.successText}</p>
              <p className={styles.muted}>{t.reviews.pendingNote}</p>
            </div>
          ) : (
            <form className={styles.form} onSubmit={onSubmit} noValidate>
              <h3>{t.reviews.formTitle}</h3>
              <p className={styles.formNote}>{t.reviews.formNote}</p>

              <div className="field">
                <label htmlFor="review-name">{t.reviews.name}</label>
                <input
                  id="review-name"
                  className="input"
                  type="text"
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>

              <div className="field">
                <label htmlFor="review-city">{t.reviews.city}</label>
                <input
                  id="review-city"
                  className="input"
                  type="text"
                  autoComplete="address-level2"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                />
              </div>

              <div className="field">
                <span className={styles.ratingLabel}>{t.reviews.rating}</span>
                <StarRating
                  value={rating}
                  onChange={setRating}
                  label={t.reviews.rating}
                  outOf={t.reviews.ratingOutOf}
                />
              </div>

              <div className="field">
                <label htmlFor="review-comment">{t.reviews.comment}</label>
                <textarea
                  id="review-comment"
                  className="textarea"
                  placeholder={t.reviews.commentPlaceholder}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                />
              </div>

              {formError && (
                <p className={styles.error} role="alert">
                  {formError}
                </p>
              )}

              <button
                type="submit"
                className="btn btn--primary"
                aria-disabled={submitting}
              >
                {submitting ? t.reviews.submitting : t.reviews.submit}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
