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

console.log('=== Checking anchor_events Schema ===\n');
console.log(`Testing against: ${supabaseUrl}\n`);

async function checkSchema() {
  // Try to select a row to see the structure
  const response = await fetch(`${supabaseUrl}/rest/v1/anchor_events?select=*&limit=1`, {
    method: 'GET',
    headers: {
      'apikey': supabaseServiceKey,
      'Authorization': `Bearer ${supabaseServiceKey}`,
      'Content-Type': 'application/json'
    }
  });

  const text = await response.text();
  console.log('Sample row structure:');
  console.log(text);
}

checkSchema().catch(console.error);
