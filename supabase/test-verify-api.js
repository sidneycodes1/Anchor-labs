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

console.log('=== Testing Verify API Logic ===\n');
console.log(`Testing against: ${supabaseUrl}\n`);

async function testVerifyLogic() {
  // Get an existing anchor event
  const response = await fetch(`${supabaseUrl}/rest/v1/anchor_events?select=id,anchor_status&limit=1`, {
    method: 'GET',
    headers: {
      'apikey': supabaseServiceKey,
      'Authorization': `Bearer ${supabaseServiceKey}`,
      'Content-Type': 'application/json'
    }
  });

  const events = await response.json();
  
  if (events.length === 0) {
    console.log('No anchor events found in database');
    return;
  }

  const testEvent = events[0];
  console.log(`Testing with event ID: ${testEvent.id}`);
  console.log(`Event anchor_status: ${testEvent.anchor_status}\n`);

  // Test the verify API directly
  const verifyResponse = await fetch('http://localhost:3000/api/verify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ evidenceId: testEvent.id })
  });

  if (verifyResponse.ok) {
    const verifyData = await verifyResponse.json();
    console.log('Verify API Response:');
    console.log(JSON.stringify(verifyData, null, 2));
    
    console.log('\n=== Analysis ===');
    console.log(`Result: ${verifyData.result}`);
    console.log(`Is this fake "always match"? ${verifyData.result === 'match' ? 'POSSIBLY - needs verification' : 'NO - appears to be real logic'}`);
  } else {
    console.log('Verify API failed:', await verifyResponse.text());
  }
}

testVerifyLogic().catch(console.error);
