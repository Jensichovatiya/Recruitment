$connectionString = "Server=192.168.1.27;Database=Job Recruitment;User Id=sa;Password=sys@123;TrustServerCertificate=True;"
$connection = New-Object System.Data.SqlClient.SqlConnection($connectionString)

try {
    $connection.Open()
    Write-Host "Connected successfully!" -ForegroundColor Green

    # Test USP_GetAllPipelines
    Write-Host "`n--- Testing USP_GetAllPipelines ---"
    $command = $connection.CreateCommand()
    $command.CommandText = "EXEC USP_GetAllPipelines"
    $adapter = New-Object System.Data.SqlClient.SqlDataAdapter($command)
    $dataset = New-Object System.Data.DataSet
    [void]$adapter.Fill($dataset)

    Write-Host "Result sets count: $($dataset.Tables.Count)"
    for ($i = 0; $i -lt $dataset.Tables.Count; $i++) {
        Write-Host "Table $i rows: $($dataset.Tables[$i].Rows.Count)"
        if ($dataset.Tables[$i].Rows.Count -gt 0) {
            $firstRow = $dataset.Tables[$i].Rows[0]
            Write-Host ("Sample columns in Table " + $i + ": ") -NoNewline
            foreach ($col in $dataset.Tables[$i].Columns) {
                Write-Host "$($col.ColumnName) ($($firstRow[$col.ColumnName])), " -NoNewline
            }
            Write-Host ""
        }
    }

    # Test USP_GetPipelineById for ID 4
    Write-Host "`n--- Testing USP_GetPipelineById 4 ---"
    $command2 = $connection.CreateCommand()
    $command2.CommandText = "EXEC USP_GetPipelineById @Id=4"
    $adapter2 = New-Object System.Data.SqlClient.SqlDataAdapter($command2)
    $dataset2 = New-Object System.Data.DataSet
    [void]$adapter2.Fill($dataset2)

    Write-Host "Result sets count: $($dataset2.Tables.Count)"
    for ($i = 0; $i -lt $dataset2.Tables.Count; $i++) {
        Write-Host "Table $i rows: $($dataset2.Tables[$i].Rows.Count)"
    }

} catch {
    Write-Error "Database error: $_"
} finally {
    $connection.Close()
}
