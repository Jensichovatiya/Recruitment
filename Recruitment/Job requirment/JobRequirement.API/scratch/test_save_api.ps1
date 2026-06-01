$connString = "Server=localhost;Database=Job Recruitment;User Id=sa;Password=sys@123;TrustServerCertificate=True;"
try {
    $data = Invoke-RestMethod -Uri "http://localhost:55462/api/CareerSite/get-data?preview=true" -Method Get
    $settings = $data.data.settings
    $settings.companyName = "Tracket Test Co"
    
    $jsonPayload = ConvertTo-Json -InputObject $settings -Depth 10
    $response = Invoke-RestMethod -Uri "http://localhost:55462/api/CareerSite/update-settings" -Method Post -Body $jsonPayload -ContentType "application/json"
    
    Write-Output "Update Settings API Response:"
    Write-Output "  Success    : $($response.success)"
    Write-Output "  Message    : $($response.message)"
    Write-Output "  StatusCode : $($response.statusCode)"
} catch {
    Write-Error $_.Exception.Message
}
