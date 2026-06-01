$connString = "Server=localhost;Database=Job Recruitment;User Id=sa;Password=sys@123;TrustServerCertificate=True;"
$connection = New-Object System.Data.SqlClient.SqlConnection($connString)
try {
    $connection.Open()
    $scriptPath = Join-Path $PSScriptRoot "career_site_draft_publish.sql"
    $sql = Get-Content -Raw -Path $scriptPath
    $statements = [System.Text.RegularExpressions.Regex]::Split($sql, "^\s*GO\s*$", [System.Text.RegularExpressions.RegexOptions]::Multiline)
    
    foreach ($statement in $statements) {
        if (-not [string]::IsNullOrWhiteSpace($statement)) {
            $command = $connection.CreateCommand()
            $command.CommandText = $statement
            $command.ExecuteNonQuery() | Out-Null
        }
    }
    Write-Output "Successfully applied draft/publish database schema and stored procedures!"
} catch {
    Write-Error $_.Exception.Message
} finally {
    if ($connection.State -eq [System.Data.ConnectionState]::Open) {
        $connection.Close()
    }
}
