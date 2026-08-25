const fs = require('fs');
let code = fs.readFileSync('src/context/StoreContext.tsx', 'utf-8');

// We just remove the Swal.fire calls
code = code.replace(/Swal\.fire\(\{\s*icon:\s*'success',\s*title:\s*'Product Published to Database',[\s\S]*?\}\);/g, '');
code = code.replace(/Swal\.fire\(\{\s*icon:\s*'success',\s*title:\s*'Product Updated in Database',[\s\S]*?\}\);/g, '');
code = code.replace(/Swal\.fire\(\{\s*icon:\s*'success',\s*title:\s*'Product Deleted',[\s\S]*?\}\);/g, '');

fs.writeFileSync('src/context/StoreContext.tsx', code);
