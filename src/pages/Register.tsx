import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Button, Input } from '../components/ui';
import { AuthShell } from './Login';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const e: Record<string, string> = {};
    if (name.trim().length < 2) e.name = 'Name is too short';
    if (!email.includes('@')) e.email = 'Enter a valid email';
    if (password.length < 4) e.password = 'Min 4 characters';
    if (password !== confirm) e.confirm = 'Passwords do not match';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      const { needsConfirmation } = await register(name, email, password);

      if (needsConfirmation) {
        // Bug fix #5: Supabase requires email confirmation — don't push to /dashboard
        toast.info('Check your email to confirm your account before signing in.');
        navigate('/login', { replace: true });
      } else {
        toast.success('Account created! Welcome aboard.');
        navigate('/dashboard', { replace: true });
      }
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell title="Create your account" subtitle="Start managing your workspace in minutes.">
      <form onSubmit={onSubmit} className="space-y-4">
        <Input label="Full name" value={name} onChange={e => setName(e.target.value)} error={errors.name} placeholder="Jane Doe" />
        <Input label="Email" type="email" value={email} onChange={e => setEmail(e.target.value)} error={errors.email} placeholder="you@nova.app" />
        <Input label="Password" type="password" value={password} onChange={e => setPassword(e.target.value)} error={errors.password} placeholder="••••••••" />
        <Input label="Confirm password" type="password" value={confirm} onChange={e => setConfirm(e.target.value)} error={errors.confirm} placeholder="••••••••" />
        <Button type="submit" disabled={loading} className="w-full">{loading ? 'Creating...' : 'Create account'}</Button>
        <p className="text-center text-xs text-[var(--color-muted)]">
          Already have an account? <Link to="/login" className="text-[var(--color-brand-2)] font-medium">Sign in</Link>
        </p>
      </form>
    </AuthShell>
  );
}
