import { Menu, Sun, Moon, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Link } from 'react-router-dom';
import { useToast } from '../context/ToastContext';

export function Topbar({ onMenu }: { onMenu: () => void }) {
  const { user, logout } = useAuth();
  const { theme, toggle } = useTheme();
  const toast = useToast();

  const onLogout = () => {
    logout();
    toast.info('You have been signed out');
  };

  return (
    <header className="sticky top-0 z-20 bg-[var(--color-bg)]/80 backdrop-blur-md border-b border-[var(--color-border)]">
      <div className="flex items-center gap-3 px-4 sm:px-6 py-4">
        <button
          onClick={onMenu}
          className="lg:hidden w-10 h-10 rounded-xl bg-[var(--color-surface)] border border-[var(--color-border)] grid place-items-center text-[var(--color-muted)]"
        >
          <Menu size={20} />
        </button>

        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          <button
            onClick={toggle}
            className="w-10 h-10 rounded-xl bg-[var(--color-surface)] border border-[var(--color-border)] grid place-items-center text-[var(--color-muted)] hover:text-[var(--color-text)] transition"
            title="Toggle theme"
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          <Link
            to="/profile"
            className="flex items-center gap-3 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl pl-1 pr-3 py-1 hover:border-[var(--color-brand)] transition"
          >
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-[var(--color-brand)] to-[var(--color-accent-2)] grid place-items-center text-white font-semibold">
              {user?.name?.[0]?.toUpperCase() || 'A'}
            </div>
            <div className="hidden sm:block text-left">
              <div className="text-xs font-semibold text-[var(--color-text)] leading-tight">{user?.name || 'Guest'}</div>
              <div className="text-[10px] text-[var(--color-muted)] capitalize">{user?.role || 'visitor'}</div>
            </div>
          </Link>

          <button
            onClick={onLogout}
            className="w-10 h-10 rounded-xl bg-[var(--color-surface)] border border-[var(--color-border)] grid place-items-center text-[var(--color-muted)] hover:text-[var(--color-danger)] hover:border-[var(--color-danger)]/40 transition"
            title="Sign out"
          >
            <LogOut size={18} />
          </button>
        </div>
      </div>
    </header>
  );
}
