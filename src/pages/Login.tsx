import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Button, Input } from '../components/ui';
import { Mail, Lock } from 'lucide-react';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const e: typeof errors = {};
    if (!email.includes('@')) e.email = 'Enter a valid email';
    if (password.length < 4) e.password = 'Min 4 characters';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      await login(email, password);
      toast.success('Welcome back!');
      const from = (location.state as { from?: string } | null)?.from || '/dashboard';
      navigate(from, { replace: true });
    } catch (err) {
      toast.error((err as Error).message || 'Login failed');
    } finally { setLoading(false); }
  };

  return (
    <AuthShell title="Welcome back" subtitle="Log in to access your Nova dashboard.">
      <form onSubmit={onSubmit} className="space-y-4">
        <div className="relative">
          <Mail size={16} className="absolute left-3 top-9 text-[var(--color-muted)]" />
          <Input label="Email" type="email" value={email} onChange={e => setEmail(e.target.value)} error={errors.email} className="pl-9" />
        </div>
        <div className="relative">
          <Lock size={16} className="absolute left-3 top-9 text-[var(--color-muted)]" />
          <Input label="Password" type="password" value={password} onChange={e => setPassword(e.target.value)} error={errors.password} className="pl-9" />
        </div>
        <Button type="submit" disabled={loading} className="w-full">
          {loading ? 'Signing in...' : 'Sign in'}
        </Button>
        <p className="text-center text-xs text-[var(--color-muted)]">
          Don't have an account? <Link to="/register" className="text-[var(--color-brand-2)] font-medium">Create one</Link>
        </p>
        <p className="text-center text-[11px] text-[var(--color-muted)]/80">Tip: emails starting with "admin" get admin role.</p>
      </form>
    </AuthShell>
  );
}

export function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-[var(--color-bg)]">
      <div className="hidden lg:flex flex-col justify-between p-10 bg-gradient-to-br from-[var(--color-brand)] via-[#5b4fc7] to-[var(--color-accent-2)] text-white relative overflow-hidden">
        <div className="absolute -bottom-32 -right-32 w-96 h-96 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute top-20 -left-20 w-80 h-80 rounded-full bg-[var(--color-accent)]/30 blur-3xl" />
        <div className="relative">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-white/15 grid place-items-center">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                <path d="M3 7l9 6 9-6v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z" fill="#ffb547" />
              </svg>
            </div>
            <span className="text-2xl font-bold">Nova</span>
          </div>
        </div>
        <div className="relative">
          <h2 className="text-4xl font-bold leading-tight">Run your business with a beautiful, calm cockpit.</h2>
          <p className="mt-4 text-white/80 max-w-md">A modern admin suite for products, finance, communication, and team workflows — all in one dark, focused workspace.</p>
        </div>
        <div className="relative text-xs text-white/70">© Nova 2026</div>
      </div>
      <div className="flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-sm">
          <h1 className="text-2xl font-bold text-[var(--color-text)]">{title}</h1>
          <p className="text-sm text-[var(--color-muted)] mt-1 mb-6">{subtitle}</p>
          {children}
        </div>
      </div>
    </div>
  );
}
