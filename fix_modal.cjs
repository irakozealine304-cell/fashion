const fs = require('fs');
let code = fs.readFileSync('src/components/AdminDashboard.tsx', 'utf-8');

// 1. Remove the title "Add New Product Item"
code = code.replace(
  /{editingProduct \? 'Edit Product Catalog Item' : 'Add New Product Item'}/g,
  "{editingProduct ? 'Edit Product' : 'Add Product'}"
);

// 2. Remove the Progressive Disclosure Tabs HTML
const tabsRegex = /\{\/\* Progressive Disclosure Tabs \*\/\}.*?<\/div>\s*\{productFormTab === 'basic' \? \(\s*<div className="space-y-4">/s;
code = code.replace(tabsRegex, '<div className="space-y-4">');

// 3. Remove the Color Shade and split between tabs
const colorShadeRegex = /\s*<\/div>\s*\) : \(\s*<div className="space-y-4">\s*\{\/\* Shop Specifications Row \*\/\}\s*<div className="grid grid-cols-1 sm:grid-cols-3 gap-3">\s*<div>\s*<label className="block text-stone-700 font-bold uppercase tracking-wider text-\[10px\] mb-1">\s*Color Shade\s*<\/label>\s*<input\s*type="text"\s*value=\{prodForm\.colour\}\s*onChange=\{\(e\) => setProdForm\(\{ \.\.\.prodForm, colour: e\.target\.value \}\)\}\s*placeholder="e\.g\. Burgundy \/ Black"\s*className="w-full px-3\.5 py-2\.5 bg-stone-50 border border-stone-200 rounded-xl text-stone-900 focus:outline-none focus:border-stone-900"\s*\/>\s*<\/div>/s;

code = code.replace(colorShadeRegex, `
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
`);

// 4. Remove the action buttons condition
const actionButtonsRegex = /\{productFormTab === 'basic' \? \([\s\S]*?&larr; Back to Basic Info\s*<\/button>\s*\)\}/s;
code = code.replace(actionButtonsRegex, '');

fs.writeFileSync('src/components/AdminDashboard.tsx', code);
