import React from 'react';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import styles from './Breadcrumbs.module.css';

interface Crumb {
  label: string;
  href?: string;
}

/** Breadcrumb trail; the last item is the current page (no link). */
export const Breadcrumbs: React.FC<{ items: Crumb[]; label: string }> = ({ items, label }) => (
  <nav aria-label={label} className={styles.nav}>
    <ol className={styles.list}>
      {items.map((item, i) => {
        const last = i === items.length - 1;
        return (
          <li key={item.label} className={styles.item}>
            {item.href && !last ? (
              <Link href={item.href}>{item.label}</Link>
            ) : (
              <span aria-current={last ? 'page' : undefined}>{item.label}</span>
            )}
            {!last && <ChevronRight size={14} aria-hidden="true" className={styles.sep} />}
          </li>
        );
      })}
    </ol>
  </nav>
);
