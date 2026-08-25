const fs = require('fs');
let code = fs.readFileSync('src/components/ShopPage.tsx', 'utf-8');

const replacement = `      )}
      {/* Load More Button */}
      {visibleCount < filteredProducts.length && (
        <div className="flex justify-center mt-12 mb-8">
          <button
            onClick={() => setVisibleCount((prev) => prev + 12)}
            className="px-8 py-3 bg-white border border-stone-200 text-stone-900 font-bold text-xs uppercase tracking-wider hover:bg-stone-50 transition-colors rounded-xl shadow-xs"
          >
            Load More Products
          </button>
        </div>
      )}
    </div>
  );
};`;

code = code.replace(/\s*\}\)\}\s*<\/div>\s*\);\s*\};\s*$/s, replacement);

fs.writeFileSync('src/components/ShopPage.tsx', code);
