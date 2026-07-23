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

console.log('=== Testing Tamper Detection ===\n');
console.log(`Testing against: ${supabaseUrl}\n`);

async function testTamperDetection() {
  // Get an existing anchor event
  const response = await fetch(`${supabaseUrl}/rest/v1/anchor_events?select=id,anchor_status,raw_receipt&limit=1`, {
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
  console.log(`Original anchor_status: ${testEvent.anchor_status}`);
  console.log(`Original raw_receipt: ${JSON.stringify(testEvent.raw_receipt)}\n`);

  // Verify original content
  console.log('Step 1: Verify original content...');
  const verify1Response = await fetch('http://localhost:3000/api/verify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ evidenceId: testEvent.id })
  });

  const verify1Data = await verify1Response.json();
  console.log(`Original verification result: ${verify1Data.result}\n`);

  // Try to modify the content (this should fail due to revoked permissions)
  console.log('Step 2: Attempt to modify content (should fail due to insert-only)...');
  const modifyResponse = await fetch(`${supabaseUrl}/rest/v1/anchor_events?id=eq.${testEvent.id}`, {
    method: 'PATCH',
    headers: {
      'apikey': supabaseServiceKey,
      'Authorization': `Bearer ${supabaseServiceKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      raw_receipt: { ...testEvent.raw_receipt, tampered: true }
    })
  });

  if (modifyResponse.ok) {
    console.log('✗ Modification succeeded (insert-only not enforced)');
  } else {
    console.log('✓ Modification correctly blocked by insert-only guarantee');
    const errorText = await modifyResponse.text();
    console.log(`  Error: ${errorText}\n`);
  }

  // Verify again (should still be the same since modification failed)
  console.log('Step 3: Verify again after attempted modification...');
  const verify2Response = await fetch('http://localhost:3000/api/verify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ evidenceId: testEvent.id })
  });

  const verify2Data = await verify2Response.json();
  console.log(`Second verification result: ${verify2Data.result}\n`);

  console.log('=== Analysis ===');
  console.log('Since modification is blocked at database level, tamper detection cannot be tested by modifying existing records.');
  console.log('The verify API logic is still fake (returns "match" based on status, not cryptographic verification).');
}

testTamperDetection().catch(console.error);
