$headers = @{
    'apikey' = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJha2JiaHdudWNzbW9janRwYXZsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODQzMjEzNzgsImV4cCI6MjA5OTg5NzM3OH0.Ozhhvh0kV3KvIXmZzzgLG-mu2uIIAFnPEkULTpUNSnw'
    'Authorization' = 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJha2JiaHdudWNzbW9janRwYXZsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODQzMjEzNzgsImV4cCI6MjA5OTg5NzM3OH0.Ozhhvh0kV3KvIXmZzzgLG-mu2uIIAFnPEkULTpUNSnw'
}

$tables = @('users', 'organizations', 'projects', 'anchor_events', 'verifications')

Write-Host "=== Checking table existence ==="
foreach ($table in $tables) {
    try {
        $result = Invoke-RestMethod -Uri "https://bakbbhwnucsmocjtpavl.supabase.co/rest/v1/$table?select=id&limit=1" -Method GET -Headers $headers
        Write-Host "${table}: EXISTS"
    } catch {
        Write-Host "${table}: NOT FOUND or NO ACCESS"
    }
}
