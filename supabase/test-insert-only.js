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
const supabaseAnonKey = envVars.NEXT_PUBLIC_SUPABASE_ANON_KEY;

console.log('=== Testing Insert-Only Guarantee ===\n');
console.log(`Testing against: ${supabaseUrl}\n`);

async function testInsertOnly() {
  // First, create test data in dependent tables
  const testUserId = '00000000-0000-0000-0000-000000000010';
  const testOrgId = '00000000-0000-0000-0000-000000000011';
  const testProjectId = '00000000-0000-0000-0000-000000000012';
  const testEventId = '00000000-0000-0000-0000-000000000013';

  // Create test user
  await fetch(`${supabaseUrl}/rest/v1/users`, {
    method: 'POST',
    headers: {
      'apikey': supabaseServiceKey,
      'Authorization': `Bearer ${supabaseServiceKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      id: testUserId,
      email: 'test-insert@example.com',
      name: 'Test Insert Only'
    })
  });

  // Create test organization
  await fetch(`${supabaseUrl}/rest/v1/organizations`, {
    method: 'POST',
    headers: {
      'apikey': supabaseServiceKey,
      'Authorization': `Bearer ${supabaseServiceKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      id: testOrgId,
      owner_user_id: testUserId
    })
  });

  // Create test project
  await fetch(`${supabaseUrl}/rest/v1/projects`, {
    method: 'POST',
    headers: {
      'apikey': supabaseServiceKey,
      'Authorization': `Bearer ${supabaseServiceKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      id: testProjectId,
      org_id: testOrgId,
      user_id: testUserId,
      title: 'Test Insert Only Project',
      status: 'local'
    })
  });

  // Test 1: Insert into anchor_events (should succeed)
  console.log('Test 1: Inserting a row into anchor_events...');
  const insertResponse = await fetch(`${supabaseUrl}/rest/v1/anchor_events`, {
    method: 'POST',
    headers: {
      'apikey': supabaseServiceKey,
      'Authorization': `Bearer ${supabaseServiceKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      id: testEventId,
      project_id: testProjectId,
      org_id: testOrgId,
      material_kind: 'text',
      anchor_status: 'local_only',
      raw_receipt: { test: 'data' },
      raw_bundle: { bundle: 'data' }
    })
  });

  if (insertResponse.ok) {
    console.log('✓ INSERT succeeded');
  } else {
    const text = await insertResponse.text();
    console.log(`✗ INSERT failed: ${text}`);
  }

  // Test 2: Attempt UPDATE on anchor_events with service role (should fail due to revoked permissions)
  console.log('\nTest 2: Attempting UPDATE on anchor_events with service role...');
  const updateResponse = await fetch(`${supabaseUrl}/rest/v1/anchor_events?id=eq.${testEventId}`, {
    method: 'PATCH',
    headers: {
      'apikey': supabaseServiceKey,
      'Authorization': `Bearer ${supabaseServiceKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      anchor_status: 'pending_submit'
    })
  });

  if (updateResponse.ok) {
    console.log('✗ UPDATE succeeded (this should NOT happen - permissions not revoked)');
  } else {
    const text = await updateResponse.text();
    console.log('✓ UPDATE correctly rejected');
    console.log(`  Error: ${text}`);
  }

  // Test 3: Attempt DELETE on anchor_events with service role (should fail due to revoked permissions)
  console.log('\nTest 3: Attempting DELETE on anchor_events with service role...');
  const deleteResponse = await fetch(`${supabaseUrl}/rest/v1/anchor_events?id=eq.${testEventId}`, {
    method: 'DELETE',
    headers: {
      'apikey': supabaseServiceKey,
      'Authorization': `Bearer ${supabaseServiceKey}`,
      'Content-Type': 'application/json'
    }
  });

  if (deleteResponse.ok) {
    console.log('✗ DELETE succeeded (this should NOT happen - permissions not revoked)');
  } else {
    const text = await deleteResponse.text();
    console.log('✓ DELETE correctly rejected');
    console.log(`  Error: ${text}`);
  }

  // Cleanup (using service role - delete from dependent tables first)
  console.log('\nCleanup: Removing test data...');
  await fetch(`${supabaseUrl}/rest/v1/projects?id=eq.${testProjectId}`, {
    method: 'DELETE',
    headers: {
      'apikey': supabaseServiceKey,
      'Authorization': `Bearer ${supabaseServiceKey}`,
      'Content-Type': 'application/json'
    }
  });
  await fetch(`${supabaseUrl}/rest/v1/organizations?id=eq.${testOrgId}`, {
    method: 'DELETE',
    headers: {
      'apikey': supabaseServiceKey,
      'Authorization': `Bearer ${supabaseServiceKey}`,
      'Content-Type': 'application/json'
    }
  });
  await fetch(`${supabaseUrl}/rest/v1/users?id=eq.${testUserId}`, {
    method: 'DELETE',
    headers: {
      'apikey': supabaseServiceKey,
      'Authorization': `Bearer ${supabaseServiceKey}`,
      'Content-Type': 'application/json'
    }
  });
  console.log('✓ Test data cleaned up (except anchor_events row which cannot be deleted)');

  console.log('\n=== Test Summary ===');
  console.log('If Tests 2 and 3 show rejections, the insert-only guarantee is enforced at the database level.');
}

testInsertOnly().catch(console.error);
