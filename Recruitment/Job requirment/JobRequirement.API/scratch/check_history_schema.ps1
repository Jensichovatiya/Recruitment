$connectionString = "Server=192.168.1.27;Database=Job Recruitment;User Id=sa;Password=sys@123;TrustServerCertificate=True;"
$connection = New-Object System.Data.SqlClient.SqlConnection($connectionString)

try {
    $connection.Open()
    $command = $connection.CreateCommand()
    $command.CommandText = "SELECT TOP 1 * FROM Tracket_Master_CandidateStage"
    $adapter = New-Object System.Data.SqlClient.SqlDataAdapter($command)
    $dataset = New-Object System.Data.DataSet
    [void]$adapter.Fill($dataset)

    Write-Host "Tracket_Master_CandidateStage Columns:" -ForegroundColor Green
    $table = $dataset.Tables[0]
    if ($table.Rows.Count -gt 0) {
        foreach ($col in $table.Columns) {
            Write-Host "$($col.ColumnName) (Value: $($table.Rows[0][$col.ColumnName]))"
        }
    } else {
        Write-Host "No rows found."
    }

} catch {
    Write-Error "Database error: $_"
} finally {
    $connection.Close()
}
