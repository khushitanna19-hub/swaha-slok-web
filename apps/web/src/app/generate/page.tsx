'use client';

import { useI18n } from '../providers';
import { BirthForm } from '../../components/birth-form';
import '../page.css';

export default function GeneratePage() {
  const { t } = useI18n();

  return (
    <main id="main" className="page page--form">
      <section className="hero">
        <h1>{t.birthForm.title}</h1>
        <p className="hero-sub">{t.tagline}</p>
      </section>

      <section className="card" aria-label={t.birthForm.title}>
        <BirthForm />
      </section>
    </main>
  );
}
