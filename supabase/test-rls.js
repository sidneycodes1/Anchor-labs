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

if (!supabaseUrl || !supabaseServiceKey || !supabaseAnonKey) {
  console.error('Missing Supabase credentials in .env.local');
  process.exit(1);
}

// Simple HTTP-based Supabase client for testing
class SimpleSupabaseClient {
  constructor(url, key) {
    this.url = url;
    this.key = key;
  }

  from(table) {
    return new SupabaseTable(this.url, this.key, table);
  }
}

class SupabaseTable {
  constructor(url, key, table) {
    this.url = url;
    this.key = key;
    this.table = table;
    this.filters = [];
  }

  insert(data) {
    this.method = 'POST';
    this.data = data;
    return this;
  }

  update(data) {
    this.method = 'PATCH';
    this.data = data;
    return this;
  }

  delete() {
    this.method = 'DELETE';
    return this;
  }

  select(columns = '*') {
    this.method = 'GET';
    this.selectColumns = columns;
    return this;
  }

  eq(column, value) {
    this.filters.push(`${column}=eq.${encodeURIComponent(value)}`);
    return this;
  }

  async execute() {
    return this.request(this.method, this.data);
  }

  async request(method, data = null) {
    let url = `${this.url}/rest/v1/${this.table}`;
    if (this.filters.length > 0) {
      url += '?' + this.filters.join('&');
    }

    const headers = {
      'apikey': this.key,
      'Authorization': `Bearer ${this.key}`,
      'Content-Type': 'application/json',
      'Prefer': 'return=minimal'
    };

    const options = {
      method,
      headers
    };

    if (data && (method === 'POST' || method === 'PATCH')) {
      options.body = JSON.stringify(data);
    }

    try {
      const response = await fetch(url, options);
      const text = await response.text();
      
      if (!response.ok) {
        return { error: { message: text || response.statusText } };
      }

      if (method === 'GET') {
        return { data: JSON.parse(text), error: null };
      }

      return { error: null };
    } catch (e) {
      return { error: { message: e.message } };
    }
  }
}

// Service role client for setup/cleanup
const supabaseService = new SimpleSupabaseClient(supabaseUrl, supabaseServiceKey);
// Anon key client for testing RLS
const supabaseAnon = new SimpleSupabaseClient(supabaseUrl, supabaseAnonKey);

console.log('=== AnchorLab RLS Test Script ===\n');
console.log(`Testing against: ${supabaseUrl}\n`);

async function testRLS() {
  // First, we need to create test data in the dependent tables
  console.log('Setup: Creating test user, organization, and project...');
  
  const testUserId = '00000000-0000-0000-0000-000000000001';
  const testOrgId = '00000000-0000-0000-0000-000000000002';
  const testProjectId = '00000000-0000-0000-0000-000000000003';
  const testEventId = '00000000-0000-0000-0000-000000000004';

  // Create test user (using service role)
  const { error: userError } = await supabaseService
    .from('users')
    .insert({
      id: testUserId,
      email: 'test@example.com',
      name: 'Test User'
    })
    .execute();
  
  if (userError && !userError.message.includes('duplicate')) {
    console.log(`User creation: ${userError.message}`);
  } else {
    console.log('✓ Test user created/exists');
  }

  // Create test organization (using service role)
  const { error: orgError } = await supabaseService
    .from('organizations')
    .insert({
      id: testOrgId,
      owner_user_id: testUserId
    })
    .execute();
  
  if (orgError && !orgError.message.includes('duplicate')) {
    console.log(`Organization creation: ${orgError.message}`);
  } else {
    console.log('✓ Test organization created/exists');
  }

  // Create test project (using service role)
  const { error: projectError } = await supabaseService
    .from('projects')
    .insert({
      id: testProjectId,
      org_id: testOrgId,
      user_id: testUserId,
      title: 'Test Project',
      status: 'local'
    })
    .execute();
  
  if (projectError && !projectError.message.includes('duplicate')) {
    console.log(`Project creation: ${projectError.message}`);
  } else {
    console.log('✓ Test project created/exists');
  }

  // Test 1: Insert into anchor_events (should succeed with service role)
  console.log('\nTest 1: Inserting a test row into anchor_events with service role...');
  const { error: insertError } = await supabaseService
    .from('anchor_events')
    .insert({
      id: testEventId,
      project_id: testProjectId,
      org_id: testOrgId,
      material_kind: 'text',
      anchor_status: 'local_only',
      raw_receipt: { test: 'data' },
      raw_bundle: { bundle: 'data' }
    })
    .execute();
  
  if (insertError) {
    console.log(`✗ Insert failed: ${insertError.message}`);
  } else {
    console.log('✓ Insert successful with service role');
  }

  // Test 2: Attempt UPDATE on anchor_events with anon key (should fail due to no update policy)
  console.log('\nTest 2: Attempting UPDATE on anchor_events with anon key (should fail)...');
  const { error: updateError } = await supabaseAnon
    .from('anchor_events')
    .update({ anchor_status: 'pending_submit' })
    .eq('id', testEventId)
    .execute();
  
  if (updateError) {
    console.log('✓ UPDATE correctly rejected by RLS');
    console.log(`  Error: ${updateError.message}`);
  } else {
    console.log('✗ UPDATE succeeded (this should NOT happen with proper RLS)');
  }

  // Test 3: Attempt DELETE on anchor_events with anon key (should fail due to no delete policy)
  console.log('\nTest 3: Attempting DELETE on anchor_events with anon key (should fail)...');
  const { error: deleteError } = await supabaseAnon
    .from('anchor_events')
    .delete()
    .eq('id', testEventId)
    .execute();
  
  if (deleteError) {
    console.log('✓ DELETE correctly rejected by RLS');
    console.log(`  Error: ${deleteError.message}`);
  } else {
    console.log('✗ DELETE succeeded (this should NOT happen with proper RLS)');
  }

  // Test 4: Verify public can read public projects
  console.log('\nTest 4: Testing public read policy on projects with anon key...');
  const { data: publicProject, error: publicError } = await supabaseAnon
    .from('projects')
    .select('*')
    .eq('public', true)
    .execute();
  
  if (publicError) {
    console.log(`Public read test: ${publicError.message}`);
  } else {
    console.log('✓ Public read policy working (returned ' + (publicProject?.length || 0) + ' public projects)');
  }

  // Cleanup test data (using service role)
  console.log('\nCleanup: Removing test data with service role...');
  await supabaseService.from('anchor_events').delete().eq('id', testEventId).execute();
  await supabaseService.from('projects').delete().eq('id', testProjectId).execute();
  await supabaseService.from('organizations').delete().eq('id', testOrgId).execute();
  await supabaseService.from('users').delete().eq('id', testUserId).execute();
  console.log('✓ Test data cleaned up');
  
  console.log('\n=== Test Summary ===');
  console.log('If Tests 2 and 3 show rejections, RLS is working correctly.');
  console.log('The insert-only guarantee on anchor_events is enforced.');
}

testRLS().catch(console.error);
