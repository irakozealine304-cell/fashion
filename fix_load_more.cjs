const fs = require('fs');
let code = fs.readFileSync('src/components/ShopPage.tsx', 'utf-8');

// Add visibleCount state
if (!code.includes('visibleCount')) {
  code = code.replace(
    /const \[openDropdown, setOpenDropdown\] = useState<string \| null>\(null\);/,
    'const [openDropdown, setOpenDropdown] = useState<string | null>(null);\n  const [visibleCount, setVisibleCount] = useState<number>(12);'
  );
}

// Reset visibleCount when filters change
const resetEffect = `
  useEffect(() => {
    setVisibleCount(12);
  }, [selectedCategoryFilter, selectedStyle, selectedSize, selectedBodyFit, priceRange, selectedFabric, searchQuery, sortBy, selectedCategory]);
`;
if (!code.includes('setVisibleCount(12)')) {
  code = code.replace(/const activeFilterCount = useMemo/, resetEffect + '\n  const activeFilterCount = useMemo');
}

// Update the mapping to use slice
code = code.replace(/\{filteredProducts\.map\(\(product\) => \(/g, '{filteredProducts.slice(0, visibleCount).map((product) => (');

// Add Load More button
const loadMoreBtn = `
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
    </div>
  );
};
`;
code = code.replace(/<\/div>\s*<\/div>\s*\);\s*};\s*$/s, loadMoreBtn);

fs.writeFileSync('src/components/ShopPage.tsx', code);
