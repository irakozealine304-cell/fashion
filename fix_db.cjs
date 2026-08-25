const fs = require('fs');
let db = JSON.parse(fs.readFileSync('database_state.json', 'utf-8'));

// Filter out duplicates based on email
const uniqueUsers = [];
const emails = new Set();
for (const u of db.users) {
  if (!emails.has(u.email)) {
    emails.add(u.email);
    uniqueUsers.push(u);
  }
}
db.users = uniqueUsers;

fs.writeFileSync('database_state.json', JSON.stringify(db, null, 2));
