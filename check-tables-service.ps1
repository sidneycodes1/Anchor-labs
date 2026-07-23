$headers = @{
    'apikey' = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJha2JiaHdudWNzbW9janRwYXZsIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc4NDMyMTM3OCwiZXhwIjoyMDk5ODk3Mzc4fQ.TB8TQVFimvZMohCMulpne2H_qNL-HWP0cQ7EPLdUCEE'
    'Authorization' = 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJha2JiaHdudWNzbW9janRwYXZsIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc4NDMyMTM3OCwiZXhwIjoyMDk5ODk3Mzc4fQ.TB8TQVFimvZMohCMulpne2H_qNL-HWP0cQ7EPLdUCEE'
}

$tables = @('users', 'organizations', 'projects', 'anchor_events', 'verifications')

Write-Host "=== Checking table existence with service role ==="
foreach ($table in $tables) {
    try {
        $result = Invoke-RestMethod -Uri "https://bakbbhwnucsmocjtpavl.supabase.co/rest/v1/$table?select=id&limit=1" -Method GET -Headers $headers
        Write-Host "${table}: EXISTS"
    } catch {
        Write-Host "${table}: NOT FOUND or NO ACCESS"
    }
}
