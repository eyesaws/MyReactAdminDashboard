import fs from 'fs';

async function generateSQL() {
  console.log('Fetching products from DummyJSON...');
  try {
    const res = await fetch('https://dummyjson.com/products?limit=50');
    const data = await res.json();
    
    let sql = `INSERT INTO public.products (title, description, price, category, brand, rating, stock, thumbnail, images)\nVALUES\n`;
    
    const values = data.products.map(p => {
      const title = p.title.replace(/'/g, "''");
      const desc = p.description.replace(/'/g, "''");
      const brand = p.brand ? `'${p.brand.replace(/'/g, "''")}'` : 'NULL';
      const thumb = p.thumbnail ? `'${p.thumbnail.replace(/'/g, "''")}'` : 'NULL';
      const imagesArray = p.images && p.images.length ? `ARRAY[${p.images.map(img => `'${img.replace(/'/g, "''")}'`).join(', ')}]::text[]` : `ARRAY[]::text[]`;
      
      return `  ('${title}', '${desc}', ${p.price}, '${p.category}', ${brand}, ${p.rating || 0}, ${p.stock || 0}, ${thumb}, ${imagesArray})`;
    });

    sql += values.join(',\n') + ';\n';
    
    fs.writeFileSync('seed.sql', sql, 'utf8');
    console.log('✅ Generated seed.sql!');
  } catch (err) {
    console.error('Generation failed:', err);
  }
}

generateSQL();
