$connectionString = "Server=192.168.1.27;Database=Job Recruitment;User Id=sa;Password=sys@123;TrustServerCertificate=True;"
$connection = New-Object System.Data.SqlClient.SqlConnection($connectionString)

try {
    $connection.Open()
    $command = $connection.CreateCommand()
    
    # 1. Update Job 10003 to point to Pipeline 2
    $command.CommandText = "UPDATE Tracket_Master_job SET JobPipelineId = 2 WHERE JobId = 10003"
    $rowsJob = $command.ExecuteNonQuery()
    Write-Host "Updated Job 10003 Pipeline to 2: $rowsJob row(s) updated." -ForegroundColor Green

    # 2. Run check for PipelineId = 2
    $command.CommandText = "EXEC USP_GetPipelineDashboard @PipelineId = 2"
    $adapter = New-Object System.Data.SqlClient.SqlDataAdapter($command)
    $dataset = New-Object System.Data.DataSet
    [void]$adapter.Fill($dataset)
    
    Write-Host "SP Output for PipelineId = 2:" -ForegroundColor Green
    foreach ($row in $dataset.Tables[1].Rows) {
        Write-Host $row[0] -ForegroundColor Yellow
    }

} catch {
    Write-Error $_
} finally {
    $connection.Close()
}
