import { useState } from 'react';
import { Input, Textarea, Button } from './ui';
import type { Product } from '../services/api';

export type ProductFormValues = Omit<Product, 'id'>;

const empty: ProductFormValues = {
  title: '', description: '', price: 0, category: 'general', brand: '', rating: 4.5, stock: 10, thumbnail: '',
};

export function ProductForm({
  initial,
  onSubmit,
  submitLabel = 'Save',
  onCancel,
}: {
  initial?: Partial<ProductFormValues>;
  onSubmit: (v: ProductFormValues) => Promise<void> | void;
  submitLabel?: string;
  onCancel?: () => void;
}) {
  const [v, setV] = useState<ProductFormValues>({ ...empty, ...initial });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  const set = <K extends keyof ProductFormValues>(k: K, val: ProductFormValues[K]) => setV(s => ({ ...s, [k]: val }));

  const validate = () => {
    const e: Record<string, string> = {};
    if (v.title.trim().length < 3) e.title = 'Title must be at least 3 characters';
    if (v.description.trim().length < 10) e.description = 'Description must be at least 10 characters';
    if (!v.category.trim()) e.category = 'Category is required';
    if (v.price <= 0) e.price = 'Price must be greater than 0';
    if (v.stock < 0) e.stock = 'Stock cannot be negative';
    if (v.rating < 0 || v.rating > 5) e.rating = 'Rating must be 0-5';
    if (v.thumbnail && !/^https?:\/\//.test(v.thumbnail)) e.thumbnail = 'Must be a valid URL';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try { await onSubmit(v); } finally { setSubmitting(false); }
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input label="Title" value={v.title} onChange={e => set('title', e.target.value)} error={errors.title} />
        <Input label="Brand" value={v.brand || ''} onChange={e => set('brand', e.target.value)} placeholder="Optional" />
        <Input label="Category" value={v.category} onChange={e => set('category', e.target.value)} error={errors.category} />
        <Input label="Thumbnail URL" value={v.thumbnail || ''} onChange={e => set('thumbnail', e.target.value)} error={errors.thumbnail} placeholder="https://..." />
        <Input label="Price ($)" type="number" step="0.01" value={v.price} onChange={e => set('price', Number(e.target.value))} error={errors.price} />
        <Input label="Stock" type="number" value={v.stock} onChange={e => set('stock', Number(e.target.value))} error={errors.stock} />
        <Input label="Rating (0-5)" type="number" step="0.1" value={v.rating} onChange={e => set('rating', Number(e.target.value))} error={errors.rating} />
      </div>
      <Textarea label="Description" value={v.description} onChange={e => set('description', e.target.value)} error={errors.description} />

      <div className="flex justify-end gap-2 pt-2">
        {onCancel && <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>}
        <Button type="submit" disabled={submitting}>{submitting ? 'Saving...' : submitLabel}</Button>
      </div>
    </form>
  );
}
