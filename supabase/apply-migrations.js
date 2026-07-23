const fs = require('fs');
const path = require('path');

console.log('=== AnchorLab Database Migration Instructions ===\n');

const migrationDir = path.join(__dirname, 'migrations');
const files = fs.readdirSync(migrationDir)
  .filter(f => f.endsWith('.sql'))
  .sort();

console.log('Please run the following SQL files in order in your Supabase SQL Editor:');
console.log('https://app.supabase.com/project/bakbbhwnucsmocjtpavl/sql\n');

for (const file of files) {
  const filePath = path.join(migrationDir, file);
  const sql = fs.readFileSync(filePath, 'utf8');
  
  console.log(`--- ${file} ---`);
  console.log(sql);
  console.log('---\n');
}

console.log('After running these migrations, the database schema will be ready.');
console.log('Then run: node supabase/test-rls.js to verify RLS policies.');
console.log('\nNote: Migration 003_revoke_anchor_events_mutations.sql provides a stronger');
console.log('append-only guarantee by revoking UPDATE/DELETE at the Postgres grant level,');
console.log('not just RLS. This prevents even service role connections from modifying'); 
console.log('anchor_events rows after insertion.');
