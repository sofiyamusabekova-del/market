// No 'use client': the button has no state, so it works in server and client components alike
// (server pages use buttonClassName for links).
import React from 'react';
import styles from './Button.module.css';

export type ButtonVariant = 'primary' | 'accent' | 'secondary' | 'outline' | 'ghost' | 'inverse';
export type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonStyleOptions {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  className?: string;
}

/**
 * Class names for the shared button look. Use it on links that act as buttons:
 *   <Link href="/catalog" className={buttonClassName({ size: 'lg' })}>…</Link>
 *
 * Variants:
 *   primary   — near-black, the default action
 *   accent    — brand pink, at most one per screen
 *   secondary — light grey fill
 *   outline   — hairline border
 *   ghost     — text only, grey hover
 *   inverse   — white, for dark sections
 */
export function buttonClassName({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className = '',
}: ButtonStyleOptions = {}): string {
  return [styles.button, styles[variant], styles[size], fullWidth ? styles.fullWidth : '', className]
    .filter(Boolean)
    .join(' ');
}

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement>, ButtonStyleOptions {
  children: React.ReactNode;
  /** Shows a spinner and blocks clicks (e.g. while an order is being sent). */
  loading?: boolean;
  /** React 19 passes ref as a regular prop */
  ref?: React.Ref<HTMLButtonElement>;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  loading = false,
  className = '',
  type = 'button',
  disabled,
  children,
  ...props
}) => {
  return (
    <button
      type={type}
      className={buttonClassName({ variant, size, fullWidth, className })}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading && <span className={styles.spinner} aria-hidden="true" />}
      {children}
    </button>
  );
};
