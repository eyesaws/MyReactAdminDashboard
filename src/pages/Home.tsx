import { Link } from 'react-router-dom';
import { Card, Button } from '../components/ui';
import { ArrowRight, BarChart3, Shield, Layers, Package } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Home() {
  const { user } = useAuth();
  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[var(--color-brand)] via-[#5b4fc7] to-[var(--color-accent-2)] p-8 sm:p-12">
        <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -bottom-32 -left-32 w-96 h-96 rounded-full bg-[var(--color-accent)]/30 blur-3xl" />
        <div className="relative max-w-2xl">
          <span className="inline-block px-3 py-1 rounded-full bg-white/15 text-white text-xs mb-4">
            Welcome back, {user?.name}
          </span>
          <h1 className="text-3xl sm:text-5xl font-bold text-white leading-tight">
            Manage your products from one clean dashboard.
          </h1>
          <p className="text-white/90 mt-4 max-w-xl">
            Browse, search, create, edit and delete products with live data, charts and role-based access.
          </p>
          <div className="flex gap-3 mt-6 flex-wrap">
            <Link to="/dashboard">
              <Button variant="accent">
                Open Dashboard <ArrowRight size={16} />
              </Button>
            </Link>
            <Link to="/items">
              <Button variant="outline" className="!bg-white/10 !border-white/30 !text-white hover:!bg-white/20">
                Browse Products
              </Button>
            </Link>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { icon: BarChart3, title: 'Live analytics', text: 'Stats and charts derived from real product data.' },
          { icon: Shield, title: 'Auth & roles', text: 'Protected routes; only admins can create or edit.' },
          { icon: Package, title: 'Full CRUD', text: 'Create, read, update and delete products via the API.' },
          { icon: Layers, title: '10 pages', text: 'Home, login, register, dashboard, products, profile, 404 and more.' },
        ].map(({ icon: Icon, title, text }) => (
          <Card key={title}>
            <div className="w-10 h-10 rounded-xl bg-[var(--color-brand)]/15 text-[var(--color-brand-2)] grid place-items-center mb-3">
              <Icon size={18} />
            </div>
            <h3 className="font-semibold text-[var(--color-text)]">{title}</h3>
            <p className="text-sm text-[var(--color-muted)] mt-1">{text}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}
