const fs = require('fs');
const path = require('path');

// Load environment variables
const envPath = path.join(__dirname, '../apps/web/.env.local');
const envContent = fs.readFileSync(envPath, 'utf8');

const envVars = {};
envContent.split('\n').forEach(line => {
  const [key, ...valueParts] = line.split('=');
  if (key && !key.startsWith('#')) {
    envVars[key.trim()] = valueParts.join('=').trim();
  }
});

const supabaseUrl = envVars.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = envVars.SUPABASE_SERVICE_ROLE_KEY;

console.log('=== Checking Table Existence ===\n');
console.log(`Testing against: ${supabaseUrl}\n`);

async function checkTables() {
  const tables = ['users', 'organizations', 'projects', 'anchor_events', 'verifications'];
  
  for (const table of tables) {
    try {
      const response = await fetch(`${supabaseUrl}/rest/v1/${table}?select=id&limit=1`, {
        method: 'GET',
        headers: {
          'apikey': supabaseServiceKey,
          'Authorization': `Bearer ${supabaseServiceKey}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (response.ok) {
        console.log(`${table}: EXISTS`);
      } else {
        const text = await response.text();
        console.log(`${table}: ERROR - ${response.status} - ${text}`);
      }
    } catch (e) {
      console.log(`${table}: ERROR - ${e.message}`);
    }
  }
}

checkTables().catch(console.error);
