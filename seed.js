import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';

// Parse .env file manually so we don't need the dotenv package
const envPath = path.resolve('.env');
let supabaseUrl = '';
let supabaseKey = '';

if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, 'utf8');
  envContent.split('\n').forEach(line => {
    const [key, ...values] = line.split('=');
    if (key === 'VITE_SUPABASE_URL') supabaseUrl = values.join('=').trim();
    if (key === 'VITE_SUPABASE_PUBLISHABLE_KEY' || key === 'VITE_SUPABASE_ANON_KEY') {
      supabaseKey = values.join('=').trim();
    }
  });
}

if (!supabaseUrl || !supabaseKey) {
  console.error('Error: Could not find Supabase credentials in .env');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function seed() {
  console.log('Fetching products from DummyJSON...');
  try {
    const res = await fetch('https://dummyjson.com/products?limit=50');
    const data = await res.json();
    const products = data.products.map(p => ({
      title: p.title,
      description: p.description,
      price: p.price,
      category: p.category,
      brand: p.brand || null,
      rating: p.rating || 0,
      stock: p.stock || 0,
      thumbnail: p.thumbnail || null,
      images: p.images || []
    }));

    console.log(`Inserting ${products.length} products into Supabase...`);
    const { error } = await supabase.from('products').insert(products);

    if (error) {
      console.error('Failed to insert products:', error);
      process.exit(1);
    }

    console.log('✅ Seed completed successfully! Your database is now populated.');
  } catch (err) {
    console.error('Seed failed:', err);
  }
}

seed();
