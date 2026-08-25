const fs = require('fs');
let code = fs.readFileSync('src/context/StoreContext.tsx', 'utf-8');

// updateProduct
code = code.replace(/\/\/ 2\. Sync to Firestore for real-time backup[\s\S]*?console\.warn\('Firestore product update backup warning:', err\);\n      \}/, '');

// deleteProduct
code = code.replace(/\/\/ 2\. Sync to Firestore[\s\S]*?console\.warn\('Firestore product delete backup warning:', err\);\n      \}/, '');

fs.writeFileSync('src/context/StoreContext.tsx', code);
