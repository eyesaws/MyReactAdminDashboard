import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { fetchProduct, deleteProduct, type Product } from '../services/api';
import { Card, Spinner, ErrorState, Button, Badge, Modal } from '../components/ui';
import { ArrowLeft, Edit3, Trash2, Star, Package } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function ItemDetails() {
  const { id } = useParams();
  const nav = useNavigate();
  const { user } = useAuth();
  const toast = useToast();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [confirm, setConfirm] = useState(false);

  const load = () => {
    setLoading(true); setError(null);
    fetchProduct(Number(id))
      .then(setProduct)
      .catch(e => setError((e as Error).message))
      .finally(() => setLoading(false));
  };
  useEffect(load, [id]);

  if (loading) return <Spinner />;
  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!product) return null;

  const onDelete = async () => {
    try {
      await deleteProduct(product.id);
      toast.success('Product deleted');
      nav('/items');
    } catch (err) {
      // Bug fix #10: log the error instead of silently swallowing it
      console.error('Failed to delete product:', err);
      toast.error('Failed to delete');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <Link to="/items" className="inline-flex items-center gap-2 text-sm text-[var(--color-muted)] hover:text-[var(--color-text)]">
          <ArrowLeft size={16} /> Back to products
        </Link>
        {user?.role === 'admin' && (
          <div className="flex gap-2">
            <Link to={`/items/${product.id}/edit`}><Button variant="outline"><Edit3 size={14} />Edit</Button></Link>
            <Button variant="danger" onClick={() => setConfirm(true)}><Trash2 size={14} />Delete</Button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Card className="!p-0 overflow-hidden">
          <div className="aspect-square bg-[var(--color-surface-2)] grid place-items-center">
            {product.thumbnail ? <img src={product.thumbnail} alt={product.title} className="w-full h-full object-cover" />
              : <Package size={48} className="text-[var(--color-muted)]" />}
          </div>
        </Card>

        <div className="space-y-4">
          <div>
            <Badge color="muted">{product.category}</Badge>
            {product.brand && <Badge color="brand">{product.brand}</Badge>}
            <h1 className="text-3xl font-bold mt-3">{product.title}</h1>
            <div className="flex items-center gap-4 mt-3">
              <div className="text-3xl font-bold text-[var(--color-brand-2)]">${product.price}</div>
              <div className="flex items-center gap-1 text-sm text-[var(--color-muted)]">
                <Star size={14} className="text-[var(--color-accent)] fill-[var(--color-accent)]" />
                {product.rating?.toFixed(1)}
              </div>
              <Badge color={product.stock > 0 ? 'success' : 'danger'}>
                {product.stock > 0 ? `In stock: ${product.stock}` : 'Out of stock'}
              </Badge>
            </div>
          </div>

          <Card>
            <h3 className="text-sm font-semibold mb-2">Description</h3>
            <p className="text-sm text-[var(--color-muted)] leading-relaxed">{product.description}</p>
          </Card>

          <Card>
            <h3 className="text-sm font-semibold mb-3">Details</h3>
            <dl className="grid grid-cols-2 gap-y-3 text-sm">
              <dt className="text-[var(--color-muted)]">Product ID</dt><dd className="font-medium">#{product.id}</dd>
              <dt className="text-[var(--color-muted)]">Category</dt><dd className="font-medium capitalize">{product.category}</dd>
              <dt className="text-[var(--color-muted)]">Brand</dt><dd className="font-medium">{product.brand || '—'}</dd>
              <dt className="text-[var(--color-muted)]">Stock</dt><dd className="font-medium">{product.stock}</dd>
            </dl>
          </Card>
        </div>
      </div>

      <Modal open={confirm} onClose={() => setConfirm(false)} title="Delete this product?"
        footer={<>
          <Button variant="outline" onClick={() => setConfirm(false)}>Cancel</Button>
          <Button variant="danger" onClick={onDelete}>Delete</Button>
        </>}
      >
        This will permanently remove the product from your catalog.
      </Modal>
    </div>
  );
}
