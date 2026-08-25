const fs = require('fs');
let code = fs.readFileSync('src/context/StoreContext.tsx', 'utf-8');

code = code.replace(/const fetchProducts = async \(\) => \{[\s\S]*?setIsLoadingProducts\(false\);\n    \}\n  \};/, 
`const fetchProducts = async () => {
    try {
      setIsLoadingProducts(true);
      const res = await fetch('/api/products');
      if (res.ok) {
        const apiData = await res.json();
        if (Array.isArray(apiData)) {
          setProducts(apiData);
        }
      }
    } catch (e) {
      console.error('Failed to fetch products', e);
    } finally {
      setIsLoadingProducts(false);
    }
  };`);

fs.writeFileSync('src/context/StoreContext.tsx', code);
