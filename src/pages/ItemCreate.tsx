import { Link, useNavigate } from 'react-router-dom';
import { Card } from '../components/ui';
import { ArrowLeft } from 'lucide-react';
import { ProductForm } from '../components/ProductForm';
import { createProduct } from '../services/api';
import { useToast } from '../context/ToastContext';

export default function ItemCreate() {
  const nav = useNavigate();
  const toast = useToast();
  return (
    <div className="space-y-5 max-w-3xl mx-auto">
      <Link to="/items" className="inline-flex items-center gap-2 text-sm text-[var(--color-muted)] hover:text-[var(--color-text)]">
        <ArrowLeft size={16} /> Back to products
      </Link>
      <div>
        <h1 className="text-2xl font-bold">Create product</h1>
        <p className="text-sm text-[var(--color-muted)] mt-1">Fill out the details below to add a new item to your catalog.</p>
      </div>
      <Card>
        <ProductForm
          submitLabel="Create product"
          onCancel={() => nav('/items')}
          onSubmit={async v => {
            try {
              const p = await createProduct(v);
              toast.success('Product created!');
              nav(`/items/${p.id}`);
            } catch { toast.error('Failed to create product'); }
          }}
        />
      </Card>
    </div>
  );
}
