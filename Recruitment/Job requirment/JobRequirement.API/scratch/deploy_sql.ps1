$connectionString = "Server=192.168.1.27;Database=Job Recruitment;User Id=sa;Password=sys@123;TrustServerCertificate=True;"
$connection = New-Object System.Data.SqlClient.SqlConnection($connectionString)

$scriptPath = "e:\tutor\tutor\Recruitment\Job requirment\JobRequirement.API\scratch\fix_pipeline_dashboard_sp.sql"
$scriptText = [System.IO.File]::ReadAllText($scriptPath)

# Split the script by GO keyword (on its own line)
$batches = $scriptText -split "(?mi)^\s*GO\s*$"

try {
    $connection.Open()
    Write-Host "Connected successfully to run migration!" -ForegroundColor Green

    foreach ($batch in $batches) {
        if ([string]::IsNullOrWhiteSpace($batch)) { continue }
        $cmd = $connection.CreateCommand()
        $cmd.CommandText = $batch
        [void]$cmd.ExecuteNonQuery()
    }
    
    Write-Host "SQL Migration deployed successfully!" -ForegroundColor Green
} catch {
    Write-Error "Migration failed: $_"
} finally {
    $connection.Close()
}
