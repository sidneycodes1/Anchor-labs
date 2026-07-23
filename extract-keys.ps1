# Extract keys from .env.local properly
$envContent = Get-Content "C:\Users\USER\CascadeProjects\apps\web\.env.local" -Raw
Write-Host "Full content:"
Write-Host $envContent
