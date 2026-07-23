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

console.log('=== Testing RLS Cross-Org Access ===\n');
console.log(`Testing against: ${supabaseUrl}\n`);

async function testRLSCrossOrg() {
  // Create two organizations with different owners
  const org1UserId = '00000000-0000-0000-0000-000000000020';
  const org1Id = '00000000-0000-0000-0000-000000000021';
  const org1ProjectId = '00000000-0000-0000-0000-000000000022';
  
  const org2UserId = '00000000-0000-0000-0000-000000000030';
  const org2Id = '00000000-0000-0000-0000-000000000031';
  const org2ProjectId = '00000000-0000-0000-0000-000000000032';

  // Create org 1 data
  await fetch(`${supabaseUrl}/rest/v1/users`, {
    method: 'POST',
    headers: {
      'apikey': supabaseServiceKey,
      'Authorization': `Bearer ${supabaseServiceKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      id: org1UserId,
      email: 'org1@example.com',
      name: 'Org 1 User'
    })
  });

  await fetch(`${supabaseUrl}/rest/v1/organizations`, {
    method: 'POST',
    headers: {
      'apikey': supabaseServiceKey,
      'Authorization': `Bearer ${supabaseServiceKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      id: org1Id,
      owner_user_id: org1UserId
    })
  });

  await fetch(`${supabaseUrl}/rest/v1/projects`, {
    method: 'POST',
    headers: {
      'apikey': supabaseServiceKey,
      'Authorization': `Bearer ${supabaseServiceKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      id: org1ProjectId,
      org_id: org1Id,
      user_id: org1UserId,
      title: 'Org 1 Project',
      status: 'local',
      public: false
    })
  });

  // Create org 2 data
  await fetch(`${supabaseUrl}/rest/v1/users`, {
    method: 'POST',
    headers: {
      'apikey': supabaseServiceKey,
      'Authorization': `Bearer ${supabaseServiceKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      id: org2UserId,
      email: 'org2@example.com',
      name: 'Org 2 User'
    })
  });

  await fetch(`${supabaseUrl}/rest/v1/organizations`, {
    method: 'POST',
    headers: {
      'apikey': supabaseServiceKey,
      'Authorization': `Bearer ${supabaseServiceKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      id: org2Id,
      owner_user_id: org2UserId
    })
  });

  await fetch(`${supabaseUrl}/rest/v1/projects`, {
    method: 'POST',
    headers: {
      'apikey': supabaseServiceKey,
      'Authorization': `Bearer ${supabaseServiceKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      id: org2ProjectId,
      org_id: org2Id,
      user_id: org2UserId,
      title: 'Org 2 Project',
      status: 'local',
      public: false
    })
  });

  // Test: Try to read org 1's projects using anon key (should fail for non-public projects)
  console.log('Test: Attempting to read org 1\'s non-public projects with anon key...');
  const response = await fetch(`${supabaseUrl}/rest/v1/projects?org_id=eq.${org1Id}`, {
    method: 'GET',
    headers: {
      'apikey': supabaseAnonKey,
      'Authorization': `Bearer ${supabaseAnonKey}`,
      'Content-Type': 'application/json'
    }
  });

  if (response.ok) {
    const data = await response.json();
    console.log(`✗ Read succeeded - returned ${data.length} rows (RLS not blocking cross-org access)`);
  } else {
    const text = await response.text();
    console.log('✓ Read correctly blocked by RLS');
    console.log(`  Error: ${text}`);
  }

  // Cleanup
  console.log('\nCleanup: Removing test data...');
  await fetch(`${supabaseUrl}/rest/v1/projects?id=eq.${org1ProjectId}`, {
    method: 'DELETE',
    headers: {
      'apikey': supabaseServiceKey,
      'Authorization': `Bearer ${supabaseServiceKey}`,
      'Content-Type': 'application/json'
    }
  });
  await fetch(`${supabaseUrl}/rest/v1/projects?id=eq.${org2ProjectId}`, {
    method: 'DELETE',
    headers: {
      'apikey': supabaseServiceKey,
      'Authorization': `Bearer ${supabaseServiceKey}`,
      'Content-Type': 'application/json'
    }
  });
  await fetch(`${supabaseUrl}/rest/v1/organizations?id=eq.${org1Id}`, {
    method: 'DELETE',
    headers: {
      'apikey': supabaseServiceKey,
      'Authorization': `Bearer ${supabaseServiceKey}`,
      'Content-Type': 'application/json'
    }
  });
  await fetch(`${supabaseUrl}/rest/v1/organizations?id=eq.${org2Id}`, {
    method: 'DELETE',
    headers: {
      'apikey': supabaseServiceKey,
      'Authorization': `Bearer ${supabaseServiceKey}`,
      'Content-Type': 'application/json'
    }
  });
  await fetch(`${supabaseUrl}/rest/v1/users?id=eq.${org1UserId}`, {
    method: 'DELETE',
    headers: {
      'apikey': supabaseServiceKey,
      'Authorization': `Bearer ${supabaseServiceKey}`,
      'Content-Type': 'application/json'
    }
  });
  await fetch(`${supabaseUrl}/rest/v1/users?id=eq.${org2UserId}`, {
    method: 'DELETE',
    headers: {
      'apikey': supabaseServiceKey,
      'Authorization': `Bearer ${supabaseServiceKey}`,
      'Content-Type': 'application/json'
    }
  });
  console.log('✓ Test data cleaned up');

  console.log('\n=== Test Summary ===');
  console.log('If the read was blocked, RLS is correctly preventing cross-org access.');
}

testRLSCrossOrg().catch(console.error);
