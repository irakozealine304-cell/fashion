const fs = require('fs');
let code = fs.readFileSync('src/context/StoreContext.tsx', 'utf-8');

// addProduct
code = code.replace(/\/\/ 2\. Sync to Firestore for real-time backup[\s\S]*?console\.warn\('Firestore product backup sync warning:', err\);\n      \}/, '');

// updateProduct
code = code.replace(/\/\/ 2\. Sync to Firestore[\s\S]*?console\.warn\('Firestore product update warning:', err\);\n      \}/, '');

// deleteProduct
code = code.replace(/\/\/ 2\. Delete from Firestore[\s\S]*?console\.warn\('Firestore delete warning:', err\);\n      \}/, '');

fs.writeFileSync('src/context/StoreContext.tsx', code);
