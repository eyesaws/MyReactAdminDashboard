import { supabase } from '../lib/supabase';

export type Product = {
  id: number;
  title: string;
  description: string;
  price: number;
  category: string;
  brand?: string;
  rating: number;
  stock: number;
  thumbnail?: string;
  images?: string[];
  created_at?: string;
};

export async function fetchProducts(): Promise<Product[]> {
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .order('id', { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function fetchProduct(id: number): Promise<Product> {
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .eq('id', id)
    .single();

  if (error) throw error;
  if (!data) throw new Error('Product not found');
  return data;
}

export async function createProduct(input: Omit<Product, 'id'>): Promise<Product> {
  const { data, error } = await supabase
    .from('products')
    .insert([input])
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateProduct(id: number, patch: Partial<Product>): Promise<Product> {
  const { data, error } = await supabase
    .from('products')
    .update(patch)
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteProduct(id: number): Promise<void> {
  const { error } = await supabase
    .from('products')
    .delete()
    .eq('id', id);

  if (error) throw error;
}

export async function fetchCategories(): Promise<string[]> {
  // Query distinct categories from the products table
  // Since Supabase doesn't have a built-in SELECT DISTINCT for RPC without a custom function,
  // we'll fetch them all and deduplicate in JavaScript (fine for small datasets)
  // For larger datasets, you'd create a PostgreSQL function or a separate categories table.
  const { data, error } = await supabase
    .from('products')
    .select('category');

  if (error || !data) return [];
  
  const uniqueCategories = Array.from(new Set(data.map(d => d.category)));
  return uniqueCategories.filter(Boolean).sort();
}

