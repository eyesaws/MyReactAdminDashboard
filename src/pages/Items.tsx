import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchProducts, fetchCategories, deleteProduct, type Product } from '../services/api';
import { Card, Button, Spinner, EmptyState, ErrorState, Badge, Modal } from '../components/ui';
import { Plus, Search, Trash2, Edit3, Star, Package } from 'lucide-react';
import { useDebounce } from '../hooks/useDebounce';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const PAGE_SIZE = 8;

export default function Items() {
  const { user } = useAuth();
  const toast = useToast();
  const [items, setItems] = useState<Product[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<string>('all');
  const [sort, setSort] = useState<'price-asc' | 'price-desc' | 'rating' | 'title'>('rating');
  const [page, setPage] = useState(1);
  const [confirmDelete, setConfirmDelete] = useState<Product | null>(null);
  const debounced = useDebounce(search, 300);

  const load = () => {
    setLoading(true); setError(null);
    Promise.all([fetchProducts(), fetchCategories()])
      .then(([p, c]) => { setItems(p); setCategories(c); })
      .catch(e => setError((e as Error).message))
      .finally(() => setLoading(false));
  };
  useEffect(load, []);

  const filtered = useMemo(() => {
    let out = items;
    if (debounced.trim()) {
      const q = debounced.toLowerCase();
      out = out.filter(p => p.title.toLowerCase().includes(q) || p.description.toLowerCase().includes(q));
    }
    if (category !== 'all') out = out.filter(p => p.category === category);
    out = [...out].sort((a, b) => {
      if (sort === 'price-asc') return a.price - b.price;
      if (sort === 'price-desc') return b.price - a.price;
      if (sort === 'rating') return b.rating - a.rating;
      return a.title.localeCompare(b.title);
    });
    return out;
  }, [items, debounced, category, sort]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  useEffect(() => { setPage(1); }, [debounced, category, sort]);

  const onDelete = async () => {
    if (!confirmDelete) return;
    try {
      await deleteProduct(confirmDelete.id);
      setItems(items.filter(p => p.id !== confirmDelete.id));
      toast.success(`"${confirmDelete.title}" deleted`);
    } catch {
      toast.error('Failed to delete');
    } finally { setConfirmDelete(null); }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[var(--color-text)]">Products</h1>
          <p className="text-sm text-[var(--color-muted)] mt-1">{filtered.length} items in your catalog.</p>
        </div>
        {user?.role === 'admin' && (
          <Link to="/items/create"><Button><Plus size={16} />New product</Button></Link>
        )}
      </div>

      <Card className="!p-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-6 relative">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--color-muted)]" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search products..."
              className="w-full bg-[var(--color-surface-2)] border border-[var(--color-border)] rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-[var(--color-brand)]"
            />
          </div>
          <select value={category} onChange={e => setCategory(e.target.value)} className="md:col-span-3 bg-[var(--color-surface-2)] border border-[var(--color-border)] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[var(--color-brand)]">
            <option value="all">All categories</option>
            {categories.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <select value={sort} onChange={e => setSort(e.target.value as typeof sort)} className="md:col-span-3 bg-[var(--color-surface-2)] border border-[var(--color-border)] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[var(--color-brand)]">
            <option value="rating">Top rated</option>
            <option value="price-asc">Price: low to high</option>
            <option value="price-desc">Price: high to low</option>
            <option value="title">Title A–Z</option>
          </select>
        </div>
      </Card>

      {loading ? <Spinner /> :
       error ? <ErrorState message={error} onRetry={load} /> :
       filtered.length === 0 ? <EmptyState title="No products found" description="Try changing your filters or create a new product." icon={<Package size={20} />} /> : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {paginated.map(p => (
              <Card key={p.id} className="!p-4 group hover:border-[var(--color-brand)] transition">
                <Link to={`/items/${p.id}`} className="block">
                  <div className="aspect-square w-full bg-[var(--color-surface-2)] rounded-xl overflow-hidden mb-3 grid place-items-center">
                    {p.thumbnail ? (
                      <img src={p.thumbnail} alt={p.title} className="w-full h-full object-cover group-hover:scale-105 transition" loading="lazy" />
                    ) : <Package size={28} className="text-[var(--color-muted)]" />}
                  </div>
                  <Badge color="muted">{p.category}</Badge>
                  <h3 className="font-semibold mt-2 line-clamp-1">{p.title}</h3>
                  <div className="flex items-center justify-between mt-1">
                    <div className="text-lg font-bold text-[var(--color-brand-2)]">${p.price}</div>
                    <div className="flex items-center gap-1 text-xs text-[var(--color-muted)]">
                      <Star size={12} className="text-[var(--color-accent)] fill-[var(--color-accent)]" />
                      {p.rating?.toFixed(1)}
                    </div>
                  </div>
                </Link>
                {user?.role === 'admin' && (
                  <div className="flex gap-2 mt-3">
                    <Link to={`/items/${p.id}/edit`} className="flex-1">
                      <Button variant="outline" className="w-full !py-2"><Edit3 size={14} />Edit</Button>
                    </Link>
                    <Button variant="danger" className="!py-2 !px-3" onClick={() => setConfirmDelete(p)}>
                      <Trash2 size={14} />
                    </Button>
                  </div>
                )}
              </Card>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div className="text-xs text-[var(--color-muted)]">Showing {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, filtered.length)} of {filtered.length}</div>
              <div className="flex gap-1">
                <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="w-9 h-9 rounded-lg bg-[var(--color-surface)] border border-[var(--color-border)] disabled:opacity-40">‹</button>
                {Array.from({ length: totalPages }).map((_, i) => (
                  <button key={i} onClick={() => setPage(i + 1)} className={`w-9 h-9 rounded-lg border ${page === i + 1 ? 'bg-[var(--color-brand)] border-[var(--color-brand)] text-white' : 'bg-[var(--color-surface)] border-[var(--color-border)]'}`}>{i + 1}</button>
                ))}
                <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="w-9 h-9 rounded-lg bg-[var(--color-surface)] border border-[var(--color-border)] disabled:opacity-40">›</button>
              </div>
            </div>
          )}
        </>
      )}

      <Modal
        open={!!confirmDelete}
        onClose={() => setConfirmDelete(null)}
        title="Delete product?"
        footer={
          <>
            <Button variant="outline" onClick={() => setConfirmDelete(null)}>Cancel</Button>
            <Button variant="danger" onClick={onDelete}>Delete</Button>
          </>
        }
      >
        Are you sure you want to delete <span className="text-[var(--color-text)] font-medium">"{confirmDelete?.title}"</span>? This action cannot be undone.
      </Modal>
    </div>
  );
}
