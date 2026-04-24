import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

type ToastKind = 'success' | 'error' | 'info';
type Toast = { id: string; kind: ToastKind; message: string };
type Ctx = {
  toasts: Toast[];
  notify: (kind: ToastKind, message: string) => void;
  success: (m: string) => void;
  error: (m: string) => void;
  info: (m: string) => void;
  dismiss: (id: string) => void;
};

const ToastContext = createContext<Ctx | undefined>(undefined);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const dismiss = useCallback((id: string) => {
    setToasts(t => t.filter(x => x.id !== id));
  }, []);

  const notify = useCallback((kind: ToastKind, message: string) => {
    const id = crypto.randomUUID();
    setToasts(t => [...t, { id, kind, message }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3500);
  }, []);

  // Bug fix #7: wrap success/error/info in useCallback so they get stable
  // references across renders — prevents unnecessary re-renders in consumers.
  const success = useCallback((m: string) => notify('success', m), [notify]);
  const error   = useCallback((m: string) => notify('error',   m), [notify]);
  const info    = useCallback((m: string) => notify('info',    m), [notify]);

  return (
    <ToastContext.Provider value={{ toasts, notify, success, error, info, dismiss }}>
      {children}
      <div className="fixed top-5 right-5 z-[100] flex flex-col gap-3 pointer-events-none">
        {toasts.map(t => {
          const Icon = t.kind === 'success' ? CheckCircle2 : t.kind === 'error' ? AlertCircle : Info;
          const color =
            t.kind === 'success' ? 'text-[var(--color-success)] border-[var(--color-success)]/40' :
            t.kind === 'error' ? 'text-[var(--color-danger)] border-[var(--color-danger)]/40' :
            'text-[var(--color-brand-2)] border-[var(--color-brand)]/40';
          return (
            <div key={t.id} className={`slide-in pointer-events-auto flex items-center gap-3 bg-[var(--color-surface)] border ${color} rounded-xl px-4 py-3 shadow-lg min-w-[260px] max-w-sm`}>
              <Icon size={18} />
              <span className="text-sm flex-1 text-[var(--color-text)]">{t.message}</span>
              <button onClick={() => dismiss(t.id)} className="text-[var(--color-muted)] hover:text-[var(--color-text)]"><X size={16} /></button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast outside provider');
  return ctx;
}
