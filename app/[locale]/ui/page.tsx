import React from 'react';
import { notFound } from 'next/navigation';
import { Heart, ShoppingBag, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Field, Input, Select, Textarea } from '@/components/ui/Field';
import styles from './ui.module.css';

/**
 * Design-system reference page (Phase 2). Development only: returns 404 in production.
 * Use it to check tokens and components after changes.
 */
export const metadata = { robots: { index: false, follow: false } };

const swatches = [
  ['--bg-primary', '#FFFFFF', 'Background'],
  ['--bg-secondary', '#F5F5F7', 'Secondary background'],
  ['--text-primary', '#1D1D1F', 'Primary text'],
  ['--text-secondary', '#6E6E73', 'Secondary text (body)'],
  ['--text-muted', '#86868B', 'Muted (large / meta only)'],
  ['--bg-dark', '#171717', 'Dark sections'],
  ['--brand', '#E0245E', 'Brand pink'],
  ['--brand-on-dark', '#FF6FA3', 'Brand on dark'],
];

export default function DesignSystemPage() {
  if (process.env.NODE_ENV === 'production') notFound();

  return (
    <div className="container" style={{ paddingBlock: 'var(--section-y)' }}>
      <span className="eyebrow eyebrow-brand">Premium technology</span>
      <h1 className="text-display" style={{ marginTop: '0.75rem' }}>
        Технологии. Ничего лишнего.
      </h1>
      <p className="text-lead" style={{ marginTop: '1rem', maxWidth: '56ch' }}>
        Дизайн-система VOLT STORE — Design system reference. Русский и English в одной строке.
      </p>

      <section className={styles.block}>
        <h2>Цвета</h2>
        <div className={styles.swatches}>
          {swatches.map(([token, hex, label]) => (
            <div key={token} className={styles.swatch}>
              <span className={styles.chip} style={{ background: `var(${token})` }} />
              <strong>{label}</strong>
              <code>
                {token} · {hex}
              </code>
            </div>
          ))}
        </div>
      </section>

      <section className={styles.block}>
        <h2>Типографика</h2>
        <div className={styles.stack}>
          <p className="text-display">Display 88</p>
          <h1>Заголовок H1 — Heading</h1>
          <h2>Заголовок H2 — Heading</h2>
          <h3>Заголовок H3 — Smartphones & ноутбуки</h3>
          <h4>Заголовок H4 — Наличие и доставка</h4>
          <p className="text-lead">Lead — Оригинальная техника с официальной гарантией и доставкой.</p>
          <p>
            Body — Флагманский смартфон с титановым корпусом, камерой 48 Мп и выдающейся автономностью. iPhone 16 Pro
            Max, 256 ГБ, 17 890 000 сум.
          </p>
          <p className="text-sm text-secondary">Small secondary — Цены указаны в сумах.</p>
          <span className="eyebrow">Eyebrow neutral</span>
        </div>
      </section>

      <section className={styles.block}>
        <h2>Кнопки</h2>
        <div className={styles.row}>
          <Button size="lg">
            Перейти в каталог <ArrowRight size={18} />
          </Button>
          <Button variant="accent" size="lg">
            <ShoppingBag size={18} /> В корзину
          </Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="ghost">Ghost</Button>
          <Button size="sm">Small</Button>
          <Button disabled>Disabled</Button>
          <Button loading>Отправка…</Button>
        </div>
        <div className={`${styles.row} ${styles.dark} on-dark`}>
          <Button variant="inverse" size="lg">
            Смотреть предложение
          </Button>
          <Button variant="accent">Акция</Button>
          <span className="eyebrow eyebrow-brand">Акции недели</span>
        </div>
      </section>

      <section className={styles.block}>
        <h2>Метки и карточки</h2>
        <div className={styles.row}>
          <Badge variant="new">Новинка</Badge>
          <Badge variant="discount">−8%</Badge>
          <Badge variant="stock">В наличии</Badge>
          <Badge variant="neutral">Neutral</Badge>
          <Heart size={20} fill="currentColor" style={{ color: 'var(--brand)' }} aria-label="В избранном" />
        </div>
        <div className={styles.cards}>
          <div className="card card-interactive" style={{ padding: '1.5rem' }}>
            <h3>Card interactive</h3>
            <p className="text-secondary text-sm">Белая карточка с тонкой границей, тень на hover.</p>
          </div>
          <div className="card card-muted" style={{ padding: '1.5rem' }}>
            <h3>Card muted</h3>
            <p className="text-secondary text-sm">Серая подложка #F5F5F7.</p>
          </div>
        </div>
      </section>

      <section className={styles.block}>
        <h2>Поля ввода</h2>
        <div className={styles.form}>
          <Field label="Имя и фамилия" required>
            <Input placeholder="Иван Иванов" autoComplete="name" />
          </Field>
          <Field label="Телефон" required error="Укажите номер телефона">
            <Input type="tel" placeholder="+998 90 123 45 67" />
          </Field>
          <Field label="Город" hint="Доставка по Узбекистану">
            <Select defaultValue="tashkent">
              <option value="tashkent">Ташкент</option>
              <option value="samarkand">Самарканд</option>
            </Select>
          </Field>
          <Field label="Неактивное поле">
            <Input disabled defaultValue="Недоступно" />
          </Field>
          <Field label="Комментарий" className={styles.full}>
            <Textarea placeholder="Код домофона, удобное время звонка…" />
          </Field>
        </div>
      </section>
    </div>
  );
}
