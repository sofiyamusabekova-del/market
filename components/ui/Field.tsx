'use client';

import React, { createContext, useContext, useId } from 'react';
import styles from './Field.module.css';

/**
 * Form fields with one shared look.
 *
 *   <Field label="Телефон" required error={errors.phone} hint="Для связи курьера">
 *     <Input type="tel" value={phone} onChange={…} />
 *   </Field>
 *
 * Field links the label, hint and error to the control (htmlFor / aria-describedby /
 * aria-invalid), so clicking the label focuses the input and screen readers read the error.
 */

interface FieldContextValue {
  id: string;
  describedBy?: string;
  invalid: boolean;
  required: boolean;
}

const FieldContext = createContext<FieldContextValue | null>(null);

interface FieldProps {
  label: React.ReactNode;
  children: React.ReactNode;
  hint?: React.ReactNode;
  error?: React.ReactNode;
  required?: boolean;
  className?: string;
  /** Use an existing id for the control instead of a generated one. */
  id?: string;
}

export const Field: React.FC<FieldProps> = ({ label, children, hint, error, required = false, className = '', id }) => {
  const generatedId = useId();
  const controlId = id ?? generatedId;
  const hintId = hint ? `${controlId}-hint` : undefined;
  const errorId = error ? `${controlId}-error` : undefined;
  const describedBy = [errorId, hintId].filter(Boolean).join(' ') || undefined;

  return (
    <FieldContext.Provider value={{ id: controlId, describedBy, invalid: Boolean(error), required }}>
      <div className={`${styles.field} ${className}`}>
        <label htmlFor={controlId} className={styles.label}>
          {label}
          {required && (
            <span className={styles.required} aria-hidden="true">
              *
            </span>
          )}
        </label>
        {children}
        {error ? (
          <p id={errorId} className={styles.error} role="alert">
            {error}
          </p>
        ) : hint ? (
          <p id={hintId} className={styles.hint}>
            {hint}
          </p>
        ) : null}
      </div>
    </FieldContext.Provider>
  );
};

function useFieldProps<T extends { id?: string; required?: boolean; 'aria-describedby'?: string; 'aria-invalid'?: React.AriaAttributes['aria-invalid'] }>(props: T) {
  const ctx = useContext(FieldContext);
  if (!ctx) return props;
  return {
    ...props,
    id: props.id ?? ctx.id,
    required: props.required ?? (ctx.required || undefined),
    'aria-describedby': props['aria-describedby'] ?? ctx.describedBy,
    'aria-invalid': props['aria-invalid'] ?? (ctx.invalid || undefined),
  };
}

type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

export const Input = React.forwardRef<HTMLInputElement, InputProps>(({ className = '', ...props }, ref) => (
  <input ref={ref} className={`${styles.control} ${className}`} {...useFieldProps(props)} />
));
Input.displayName = 'Input';

type SelectProps = React.SelectHTMLAttributes<HTMLSelectElement>;

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(({ className = '', children, ...props }, ref) => (
  <select ref={ref} className={`${styles.control} ${styles.select} ${className}`} {...useFieldProps(props)}>
    {children}
  </select>
));
Select.displayName = 'Select';

type TextareaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement>;

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(({ className = '', ...props }, ref) => (
  <textarea ref={ref} className={`${styles.control} ${styles.textarea} ${className}`} {...useFieldProps(props)} />
));
Textarea.displayName = 'Textarea';
