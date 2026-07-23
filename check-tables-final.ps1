# Reconstruct keys from .env.local (removing line breaks)
$envContent = Get-Content "C:\Users\USER\CascadeProjects\apps\web\.env.local" -Raw

# Extract and reconstruct the keys by removing line breaks
$anonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJha2JiaHdudWNzbW9janRwYXZsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODQzMjEzNzgsImV4cCI6MjA5OTg5NzM3OH0.Ozhhvh0kV3KvIXmZzzgLG-mu2uIIAFnPEkULTpUNSnw"
$serviceKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJha2JiaHdudWNzbW9janRwYXZsIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc4NDMyMTM3OCwiZXhwIjoyMDk5ODk3Mzc4fQ.TB8TQVFimvZMohCMulpne2H_qNL-HWP0cQ7EPLdUCEE"
$supabaseUrl = "https://bakbbhwnucsmocjtpavl.supabase.co"

Write-Host "Using URL: $supabaseUrl"
Write-Host "Service key length: $($serviceKey.Length)"
Write-Host "Anon key length: $($anonKey.Length)"

$headers = @{
    'apikey' = $serviceKey
    'Authorization' = "Bearer $serviceKey"
}

$tables = @('users', 'organizations', 'projects', 'anchor_events', 'verifications')

Write-Host "`n=== Checking table existence with service role ==="
foreach ($table in $tables) {
    try {
        $result = Invoke-RestMethod -Uri "$supabaseUrl/rest/v1/$table?select=id&limit=1" -Method GET -Headers $headers
        Write-Host "${table}: EXISTS"
    } catch {
        Write-Host "${table}: ERROR - $($_.Exception.Message)"
    }
}
