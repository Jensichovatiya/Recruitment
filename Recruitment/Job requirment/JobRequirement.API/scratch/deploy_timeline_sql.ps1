$connectionString = "Server=192.168.1.27;Database=Job Recruitment;User Id=sa;Password=sys@123;TrustServerCertificate=True;"
$connection = New-Object System.Data.SqlClient.SqlConnection($connectionString)

$scripts = @(
    "e:\tutor\tutor\Recruitment\Job requirment\SQL\01_CreateOfferTable.sql",
    "e:\tutor\tutor\Recruitment\Job requirment\SQL\02_CreateUnifiedTimelineProcedures.sql"
)

try {
    $connection.Open()
    Write-Host "Connected successfully to database!" -ForegroundColor Green

    foreach ($scriptPath in $scripts) {
        Write-Host "Executing script: $scriptPath ..." -ForegroundColor Yellow
        $scriptText = [System.IO.File]::ReadAllText($scriptPath)
        
        # Split by GO statement
        $batches = $scriptText -split "(?mi)^\s*GO\s*$"
        
        foreach ($batch in $batches) {
            if ([string]::IsNullOrWhiteSpace($batch)) { continue }
            $cmd = $connection.CreateCommand()
            $cmd.CommandText = $batch
            [void]$cmd.ExecuteNonQuery()
        }
        Write-Host "Script executed successfully!" -ForegroundColor Green
    }
    
    Write-Host "All Unified Timeline SQL scripts executed successfully!" -ForegroundColor Green
} catch {
    Write-Error "Deployment failed: $_"
} finally {
    $connection.Close()
}
