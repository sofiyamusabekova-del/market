'use client';

import React, { useRef, useState } from 'react';
import { Send, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { storeInfo } from '@/lib/store-info';
import styles from './contacts.module.css';

type Field = 'name' | 'contact' | 'message';

const TOPICS = [
  { value: 'product', ru: 'Вопрос о товаре', en: 'Product question' },
  { value: 'order', ru: 'Заказ и доставка', en: 'Order and delivery' },
  { value: 'warranty', ru: 'Гарантия и возврат', en: 'Warranty and returns' },
  { value: 'other', ru: 'Другое', en: 'Other' },
];

/**
 * There is no API for site messages, so the form prepares an email in the customer's mail app.
 * TODO(owner): to receive messages on the server, choose where they go (Telegram chat or a mail service);
 * then this form can POST to a new endpoint instead of opening mailto.
 */
export const ContactForm: React.FC<{ locale: 'ru' | 'en' }> = ({ locale }) => {
  const ru = locale === 'ru';
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [topic, setTopic] = useState(TOPICS[0].value);
  const [message, setMessage] = useState('');
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({});
  const [submitted, setSubmitted] = useState(false);
  const [sent, setSent] = useState(false);
  const statusRef = useRef<HTMLDivElement>(null);

  const digits = contact.replace(/\D/g, '');
  const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.trim());
  const isPhone = digits.length >= 9 && /^[+\d\s()-]+$/.test(contact.trim());

  const errors: Partial<Record<Field, string>> = {};
  if (name.trim().length < 2) errors.name = ru ? 'Укажите, как к вам обращаться' : 'Tell us your name';
  if (!isEmail && !isPhone)
    errors.contact = ru
      ? 'Укажите телефон (+998 90 123 45 67) или e-mail, чтобы мы могли ответить'
      : 'Enter a phone (+998 90 123 45 67) or email so we can reply';
  if (message.trim().length < 10)
    errors.message = ru ? 'Опишите вопрос подробнее — хотя бы пару слов' : 'Please describe your question in a few words';

  const show = (f: Field) => (submitted || touched[f] ? errors[f] : undefined);
  const props = (f: Field) => ({
    id: `cf-${f}`,
    'aria-invalid': show(f) ? true : undefined,
    'aria-describedby': show(f) ? `cf-${f}-error` : undefined,
    onBlur: () => setTouched((t) => ({ ...t, [f]: true })),
  });
  const err = (f: Field) =>
    show(f) ? (
      <span id={`cf-${f}-error`} className={styles.error}>
        {show(f)}
      </span>
    ) : null;

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    const first = (['name', 'contact', 'message'] as Field[]).find((f) => errors[f]);
    if (first) {
      document.getElementById(`cf-${first}`)?.focus();
      return;
    }
    const topicLabel = TOPICS.find((t) => t.value === topic)?.[locale] ?? '';
    const subject = `VOLT STORE: ${topicLabel}`;
    const body = [message.trim(), '', `${ru ? 'Имя' : 'Name'}: ${name.trim()}`, `${ru ? 'Связаться' : 'Contact'}: ${contact.trim()}`].join('\n');
    window.location.href = `mailto:${storeInfo.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setSent(true);
    window.setTimeout(() => statusRef.current?.focus(), 0);
  };

  if (sent) {
    return (
      <div className={styles.sent} role="status" tabIndex={-1} ref={statusRef}>
        <CheckCircle2 size={28} className={styles.sentIcon} aria-hidden="true" />
        <h3>{ru ? 'Письмо подготовлено' : 'Your email is ready'}</h3>
        <p>
          {ru
            ? 'Мы открыли почтовое приложение с вашим сообщением — осталось нажать «Отправить». Если оно не открылось, напишите на '
            : 'We opened your mail app with the message — just press Send. If it didn’t open, write to '}
          <a href={`mailto:${storeInfo.email}`}>{storeInfo.email}</a>
          {ru ? ' или позвоните ' : ' or call '}
          <a href={storeInfo.phoneHref}>{storeInfo.phone}</a>.
        </p>
        <button type="button" className={styles.linkBtn} onClick={() => setSent(false)}>
          {ru ? 'Изменить сообщение' : 'Edit the message'}
        </button>
      </div>
    );
  }

  const errorCount = submitted ? Object.keys(errors).length : 0;

  return (
    <form className={styles.form} onSubmit={onSubmit} noValidate aria-labelledby="contact-form-title">
      <div className={styles.formRow}>
        <div className={styles.field}>
          <label htmlFor="cf-name">{ru ? 'Имя' : 'Name'}</label>
          <input {...props('name')} type="text" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
          {err('name')}
        </div>
        <div className={styles.field}>
          <label htmlFor="cf-contact">{ru ? 'Телефон или e-mail' : 'Phone or email'}</label>
          <input {...props('contact')} type="text" autoComplete="tel" value={contact} onChange={(e) => setContact(e.target.value)} />
          {err('contact')}
        </div>
      </div>

      <div className={styles.field}>
        <label htmlFor="cf-topic">{ru ? 'Тема' : 'Topic'}</label>
        <select id="cf-topic" value={topic} onChange={(e) => setTopic(e.target.value)}>
          {TOPICS.map((t) => (
            <option key={t.value} value={t.value}>
              {t[locale]}
            </option>
          ))}
        </select>
      </div>

      <div className={styles.field}>
        <label htmlFor="cf-message">{ru ? 'Сообщение' : 'Message'}</label>
        <textarea {...props('message')} rows={5} value={message} onChange={(e) => setMessage(e.target.value)} />
        {err('message')}
      </div>

      {errorCount > 0 && (
        <p className={styles.errorSummary} role="alert">
          {ru ? 'Проверьте отмеченные поля.' : 'Please check the highlighted fields.'}
        </p>
      )}

      <div className={styles.formFooter}>
        <Button type="submit" variant="primary" size="lg">
          <Send size={18} aria-hidden="true" />
          <span>{ru ? 'Написать письмо' : 'Write an email'}</span>
        </Button>
        <p className={styles.formNote}>
          {ru
            ? 'Откроется ваше почтовое приложение с готовым письмом. Отвечаем в часы поддержки.'
            : 'Your mail app will open with the email ready. We reply during support hours.'}
        </p>
      </div>
    </form>
  );
};
