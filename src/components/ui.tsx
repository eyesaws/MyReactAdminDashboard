import type { ReactNode, ButtonHTMLAttributes, InputHTMLAttributes, TextareaHTMLAttributes } from 'react';
import { cn } from '../utils/cn';

export function Card({ children, className, ...rest }: { children: ReactNode; className?: string } & React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      {...rest}
      className={cn(
        'bg-[var(--color-surface)] border border-[var(--color-border)] rounded-2xl p-5',
        className
      )}
    >
      {children}
    </div>
  );
}

// Bug fix #6: declare and handle the `loading` prop so it doesn't leak to the DOM
export function Button({
  variant = 'primary',
  className,
  children,
  loading,
  disabled,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'ghost' | 'danger' | 'outline' | 'accent';
  loading?: boolean;
}) {
  const base =
    'inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed';
  const styles = {
    primary: 'bg-[var(--color-brand)] hover:opacity-90 text-white brand-glow',
    accent: 'bg-[var(--color-accent)] hover:opacity-90 text-[#1a1b35]',
    ghost: 'text-[var(--color-muted)] hover:text-[var(--color-text)] hover:bg-[var(--color-surface-2)]',
    outline: 'border border-[var(--color-border)] text-[var(--color-text)] hover:bg-[var(--color-surface-2)]',
    danger: 'bg-[var(--color-danger)] hover:opacity-90 text-white',
  } as const;
  return (
    <button {...rest} disabled={disabled || loading} className={cn(base, styles[variant], className)}>
      {loading ? (
        <>
          <span
            className="inline-block w-4 h-4 rounded-full border-2 border-current border-t-transparent animate-spin"
            aria-hidden="true"
          />
          {children}
        </>
      ) : children}
    </button>
  );
}

export function Input(props: InputHTMLAttributes<HTMLInputElement> & { error?: string; label?: string }) {
  const { error, label, className, ...rest } = props;
  return (
    <label className="block">
      {label && <span className="block text-xs font-medium text-[var(--color-muted)] mb-1.5">{label}</span>}
      <input
        {...rest}
        className={cn(
          'w-full bg-[var(--color-surface-2)] border border-[var(--color-border)] rounded-xl px-4 py-2.5 text-sm text-[var(--color-text)] placeholder-[var(--color-muted)] focus:outline-none focus:border-[var(--color-brand)] transition-colors',
          error && '!border-[var(--color-danger)]',
          className
        )}
      />
      {error && <span className="block text-xs text-[var(--color-danger)] mt-1">{error}</span>}
    </label>
  );
}

export function Textarea(props: TextareaHTMLAttributes<HTMLTextAreaElement> & { error?: string; label?: string }) {
  const { error, label, className, ...rest } = props;
  return (
    <label className="block">
      {label && <span className="block text-xs font-medium text-[var(--color-muted)] mb-1.5">{label}</span>}
      <textarea
        {...rest}
        className={cn(
          'w-full bg-[var(--color-surface-2)] border border-[var(--color-border)] rounded-xl px-4 py-2.5 text-sm text-[var(--color-text)] placeholder-[var(--color-muted)] focus:outline-none focus:border-[var(--color-brand)] transition-colors min-h-[100px] resize-y',
          error && '!border-[var(--color-danger)]',
          className
        )}
      />
      {error && <span className="block text-xs text-[var(--color-danger)] mt-1">{error}</span>}
    </label>
  );
}

export function Badge({
  children,
  color = 'brand',
}: {
  children: ReactNode;
  color?: 'brand' | 'accent' | 'success' | 'danger' | 'muted';
}) {
  const map = {
    brand: 'bg-[var(--color-brand)]/15 text-[var(--color-brand-2)]',
    accent: 'bg-[var(--color-accent)]/15 text-[var(--color-accent)]',
    success: 'bg-[var(--color-success)]/15 text-[var(--color-success)]',
    danger: 'bg-[var(--color-danger)]/15 text-[var(--color-danger)]',
    muted: 'bg-[var(--color-surface-2)] text-[var(--color-muted)]',
  } as const;
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium',
        map[color]
      )}
    >
      {children}
    </span>
  );
}

export function Spinner({ size = 32 }: { size?: number }) {
  return (
    <div className="flex items-center justify-center" style={{ minHeight: size + 16 }}>
      <div
        className="rounded-full border-2 border-[var(--color-border)] border-t-[var(--color-brand)] animate-spin"
        style={{ width: size, height: size }}
      />
    </div>
  );
}

export function EmptyState({ title, description, icon }: { title: string; description?: string; icon?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="w-16 h-16 rounded-2xl bg-[var(--color-surface-2)] flex items-center justify-center text-[var(--color-muted)] mb-4">
        {icon}
      </div>
      <h3 className="text-lg font-semibold text-[var(--color-text)]">{title}</h3>
      {description && <p className="text-sm text-[var(--color-muted)] mt-1 max-w-sm">{description}</p>}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="w-16 h-16 rounded-2xl bg-[var(--color-danger)]/15 flex items-center justify-center text-[var(--color-danger)] mb-4 text-2xl font-bold">
        !
      </div>
      <h3 className="text-lg font-semibold text-[var(--color-text)]">Something went wrong</h3>
      <p className="text-sm text-[var(--color-muted)] mt-1 max-w-sm">{message}</p>
      {onRetry && (
        <Button variant="primary" className="mt-4" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}

export function Modal({
  open,
  onClose,
  title,
  children,
  footer,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 fade-in">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-[var(--color-surface)] border border-[var(--color-border)] rounded-2xl w-full max-w-md p-6 shadow-2xl">
        <h3 className="text-lg font-semibold text-[var(--color-text)] mb-3">{title}</h3>
        <div className="text-sm text-[var(--color-muted)] mb-5">{children}</div>
        <div className="flex justify-end gap-2">{footer}</div>
      </div>
    </div>
  );
}
