const fs = require('fs');
let code = fs.readFileSync('src/components/AdminDashboard.tsx', 'utf-8');

code = code.replace(/<\/div>\s*\}\)\s*\{\/\* Action Buttons \*\/\}/s, '</div>\n\n              {/* Action Buttons */}');

// The above replace might have failed earlier because of the spacing. Let's do it more robustly.
const regex = /<\/div>\s*\)\}\s*\{\/\* Action Buttons \*\/\}/s;
code = code.replace(regex, '</div>\n              {/* Action Buttons */}');
fs.writeFileSync('src/components/AdminDashboard.tsx', code);
