import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Card, Spinner, ErrorState } from '../components/ui';
import { ArrowLeft } from 'lucide-react';
import { ProductForm } from '../components/ProductForm';
import { fetchProduct, updateProduct, type Product } from '../services/api';
import { useToast } from '../context/ToastContext';

export default function ItemEdit() {
  const { id } = useParams();
  const nav = useNavigate();
  const toast = useToast();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = () => {
    setLoading(true); setError(null);
    fetchProduct(Number(id)).then(setProduct).catch(e => setError((e as Error).message)).finally(() => setLoading(false));
  };
  useEffect(load, [id]);

  return (
    <div className="space-y-5 max-w-3xl mx-auto">
      <Link to={`/items/${id}`} className="inline-flex items-center gap-2 text-sm text-[var(--color-muted)] hover:text-[var(--color-text)]">
        <ArrowLeft size={16} /> Back to product
      </Link>
      <div>
        <h1 className="text-2xl font-bold">Edit product</h1>
        <p className="text-sm text-[var(--color-muted)] mt-1">Update the details and save your changes.</p>
      </div>

      <Card>
        {loading ? <Spinner /> :
         error || !product ? <ErrorState message={error || 'Not found'} onRetry={load} /> : (
          <ProductForm
            initial={product}
            submitLabel="Save changes"
            onCancel={() => nav(`/items/${id}`)}
            onSubmit={async v => {
              try {
                await updateProduct(product.id, v);
                toast.success('Product updated');
                nav(`/items/${product.id}`);
              } catch { toast.error('Failed to update'); }
            }}
          />
        )}
      </Card>
    </div>
  );
}
