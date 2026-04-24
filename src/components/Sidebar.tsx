import { NavLink } from 'react-router-dom';
import { Home, LayoutDashboard, Package, User, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { cn } from '../utils/cn';

type Item = { to: string; icon: React.ComponentType<{ size?: number }>; label: string };

const items: Item[] = [
  { to: '/', icon: Home, label: 'Home' },
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/items', icon: Package, label: 'Products' },
  { to: '/profile', icon: User, label: 'Profile' },
];

export function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { logout } = useAuth();
  return (
    <>
      {open && <div className="lg:hidden fixed inset-0 bg-black/60 z-30" onClick={onClose} />}
      <aside
        className={cn(
          'fixed lg:sticky top-0 left-0 z-40 h-screen w-[88px] bg-[var(--color-sidebar)] border-r border-[var(--color-border)] flex flex-col items-center py-5 gap-2 transition-transform',
          open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
      >
        <NavLink to="/" className="w-12 h-12 rounded-2xl bg-[var(--color-brand)] grid place-items-center brand-glow mb-4">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
            <path d="M3 7l9 6 9-6v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z" fill="#ffb547" />
            <path d="M3 7l9 6 9-6-9-4-9 4z" fill="#fff" opacity=".9" />
          </svg>
        </NavLink>

        {items.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            onClick={onClose}
            title={label}
            className={({ isActive }) =>
              cn(
                'relative w-12 h-12 rounded-xl grid place-items-center text-[var(--color-muted)] hover:text-[var(--color-text)] hover:bg-[var(--color-surface-2)] transition',
                isActive && 'bg-[var(--color-brand)]/15 text-[var(--color-brand-2)]'
              )
            }
          >
            {({ isActive }) => (
              <>
                {isActive && <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-7 rounded-r-full bg-[var(--color-brand)]" />}
                <Icon size={20} />
              </>
            )}
          </NavLink>
        ))}

        <button
          onClick={() => { onClose(); logout(); }}
          title="Logout"
          className="mt-auto w-12 h-12 rounded-xl grid place-items-center text-[var(--color-muted)] hover:text-[var(--color-danger)] hover:bg-[var(--color-danger)]/10 transition"
        >
          <LogOut size={20} />
        </button>
      </aside>
    </>
  );
}
