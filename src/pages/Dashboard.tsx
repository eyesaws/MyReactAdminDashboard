import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Card, Spinner, ErrorState, Badge, Button } from '../components/ui';
import { Package, DollarSign, Star, Boxes, ArrowRight } from 'lucide-react';
import { Bar, BarChart, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid, Legend } from 'recharts';
import { fetchProducts, type Product } from '../services/api';
import { useChartTheme } from '../hooks/useChartTheme';
import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
  const { user } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const chart = useChartTheme();

  const load = () => {
    setLoading(true);
    setError(null);
    fetchProducts()
      .then(setProducts)
      .catch(e => setError((e as Error).message))
      .finally(() => setLoading(false));
  };
  useEffect(load, []);

  // Aggregations from real data
  const stats = useMemo(() => {
    if (!products.length) return null;
    const totalValue = products.reduce((s, p) => s + p.price * p.stock, 0);
    const avgRating = products.reduce((s, p) => s + p.rating, 0) / products.length;
    const totalStock = products.reduce((s, p) => s + p.stock, 0);
    return {
      total: products.length,
      totalValue: Math.round(totalValue),
      avgRating: avgRating.toFixed(2),
      totalStock,
    };
  }, [products]);

  const byCategory = useMemo(() => {
    const map = new Map<string, number>();
    products.forEach(p => map.set(p.category, (map.get(p.category) || 0) + 1));
    return Array.from(map.entries())
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 8);
  }, [products]);

  const stockBuckets = useMemo(() => {
    const buckets = [
      { name: 'Out (0)', range: [0, 0] },
      { name: 'Low (1-10)', range: [1, 10] },
      { name: 'Mid (11-50)', range: [11, 50] },
      { name: 'High (51+)', range: [51, Infinity] },
    ];
    return buckets.map(b => ({
      name: b.name,
      count: products.filter(p => p.stock >= b.range[0] && p.stock <= b.range[1]).length,
    }));
  }, [products]);

  // Bug fix #8: ratingPalette is now inside the memo so it always uses the
  // fresh `chart` values — no more stale-closure when theme or products change.
  const ratingDist = useMemo(
    () => {
      const palette = [chart.danger, chart.accent2, chart.accent, chart.brand, chart.success];
      return [1, 2, 3, 4, 5].map(r => ({
        name: `${r}★`,
        value: products.filter(p => Math.round(p.rating) === r).length,
        fill: palette[r - 1],
      }));
    },
    [products, chart]
  );

  const topRated = useMemo(
    () => [...products].sort((a, b) => b.rating - a.rating).slice(0, 5),
    [products]
  );

  const tooltipStyle = {
    background: chart.tooltipBg,
    border: `1px solid ${chart.tooltipBorder}`,
    borderRadius: 12,
    color: chart.textColor,
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[var(--color-text)]">Dashboard</h1>
          <p className="text-sm text-[var(--color-muted)] mt-1">
            Welcome back, <span className="text-[var(--color-text)] font-medium">{user?.name}</span>. Live data from your product catalog.
          </p>
        </div>
        <Link to="/items">
          <Button variant="outline">View all products <ArrowRight size={14} /></Button>
        </Link>
      </div>

      {loading ? (
        <Spinner />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : !stats ? null : (
        <>
          {/* Stat cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard icon={<Package size={18} />} label="Products" value={stats.total.toString()} tint="brand" />
            <StatCard icon={<Boxes size={18} />} label="Total stock" value={stats.totalStock.toLocaleString()} tint="accent" />
            <StatCard
              icon={<DollarSign size={18} />}
              label="Inventory value"
              value={`$${stats.totalValue.toLocaleString()}`}
              tint="brand"
            />
            <StatCard icon={<Star size={18} />} label="Avg. rating" value={stats.avgRating} tint="accent" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {/* Categories bar chart */}
            <Card className="lg:col-span-2">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-[var(--color-text)]">Products by category</h3>
                <Badge color="muted">{byCategory.length} categories</Badge>
              </div>
              <div style={{ height: 280 }}>
                <ResponsiveContainer>
                  <BarChart data={byCategory} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                    <CartesianGrid stroke={chart.grid} strokeDasharray="3 3" vertical={false} />
                    <XAxis
                      dataKey="name"
                      stroke={chart.axis}
                      fontSize={11}
                      tickLine={false}
                      axisLine={false}
                      interval={0}
                      angle={-15}
                      textAnchor="end"
                      height={50}
                    />
                    <YAxis stroke={chart.axis} fontSize={11} tickLine={false} axisLine={false} />
                    <Tooltip contentStyle={tooltipStyle} cursor={{ fill: chart.grid, opacity: 0.4 }} />
                    <Bar dataKey="value" radius={[8, 8, 0, 0]} fill={chart.brand} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>

            {/* Rating distribution pie */}
            <Card>
              <h3 className="text-sm font-semibold text-[var(--color-text)] mb-4">Ratings distribution</h3>
              <div style={{ height: 200 }}>
                <ResponsiveContainer>
                  <PieChart>
                    <Pie data={ratingDist} dataKey="value" innerRadius={48} outerRadius={75} paddingAngle={3}>
                      {ratingDist.map((d, i) => (
                        <Cell key={i} fill={d.fill} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={tooltipStyle} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-1.5 mt-2 text-xs">
                {ratingDist.map(d => (
                  <div key={d.name} className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-[var(--color-muted)]">
                      <span className="w-2 h-2 rounded-full" style={{ background: d.fill }} />
                      {d.name}
                    </span>
                    <span className="font-semibold text-[var(--color-text)]">{d.value}</span>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {/* Stock levels */}
            <Card className="lg:col-span-1">
              <h3 className="text-sm font-semibold text-[var(--color-text)] mb-4">Stock levels</h3>
              <div style={{ height: 200 }}>
                <ResponsiveContainer>
                  <BarChart data={stockBuckets} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                    <CartesianGrid stroke={chart.grid} strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="name" stroke={chart.axis} fontSize={11} tickLine={false} axisLine={false} />
                    <YAxis stroke={chart.axis} fontSize={11} tickLine={false} axisLine={false} />
                    <Tooltip contentStyle={tooltipStyle} cursor={{ fill: chart.grid, opacity: 0.4 }} />
                    <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                      {stockBuckets.map((_, i) => (
                        <Cell key={i} fill={[chart.danger, chart.accent2, chart.accent, chart.success][i]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <Legend />
            </Card>

            {/* Top rated products */}
            <Card className="lg:col-span-2">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-[var(--color-text)]">Top rated products</h3>
                <Link to="/items" className="text-xs text-[var(--color-brand-2)] hover:underline">
                  View all
                </Link>
              </div>
              <div className="space-y-2">
                {topRated.map(p => (
                  <Link
                    key={p.id}
                    to={`/items/${p.id}`}
                    className="flex items-center gap-3 p-2 rounded-xl hover:bg-[var(--color-surface-2)] transition"
                  >
                    <div className="w-12 h-12 rounded-lg bg-[var(--color-surface-2)] overflow-hidden grid place-items-center shrink-0">
                      {p.thumbnail ? (
                        <img src={p.thumbnail} alt={p.title} className="w-full h-full object-cover" />
                      ) : (
                        <Package size={16} className="text-[var(--color-muted)]" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-semibold text-[var(--color-text)] truncate">{p.title}</div>
                      <div className="text-xs text-[var(--color-muted)] capitalize">{p.category}</div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-sm font-bold text-[var(--color-brand-2)]">${p.price}</div>
                      <div className="text-xs text-[var(--color-muted)] flex items-center gap-1 justify-end">
                        <Star size={10} className="text-[var(--color-accent)] fill-[var(--color-accent)]" />
                        {p.rating.toFixed(2)}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  tint,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  tint: 'brand' | 'accent';
}) {
  const tone =
    tint === 'brand'
      ? 'bg-[var(--color-brand)]/15 text-[var(--color-brand-2)]'
      : 'bg-[var(--color-accent)]/15 text-[var(--color-accent)]';
  return (
    <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-2xl p-4 flex items-center gap-3">
      <div className={`w-11 h-11 rounded-xl ${tone} grid place-items-center shrink-0`}>{icon}</div>
      <div className="flex-1 min-w-0">
        <div className="text-xs text-[var(--color-muted)]">{label}</div>
        <div className="text-xl font-bold text-[var(--color-text)] truncate">{value}</div>
      </div>
    </div>
  );
}
