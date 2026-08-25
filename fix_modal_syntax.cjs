const fs = require('fs');
let code = fs.readFileSync('src/components/AdminDashboard.tsx', 'utf-8');

code = code.replace(/<\/div>\s*\}\)\s*\{\/\* Action Buttons \*\/\}/s, '</div>\n\n              {/* Action Buttons */}');

fs.writeFileSync('src/components/AdminDashboard.tsx', code);
