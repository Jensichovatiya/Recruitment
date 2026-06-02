$connectionString = "Server=192.168.1.27;Database=Job Recruitment;User Id=sa;Password=sys@123;TrustServerCertificate=True;"
$connection = New-Object System.Data.SqlClient.SqlConnection($connectionString)

try {
    $connection.Open()
    
    # Test Pipeline 1
    $command1 = $connection.CreateCommand()
    $command1.CommandText = "EXEC USP_GetPipelineDashboard @PipelineId=1"
    $adapter1 = New-Object System.Data.SqlClient.SqlDataAdapter($command1)
    $dataset1 = New-Object System.Data.DataSet
    [void]$adapter1.Fill($dataset1)
    Write-Host "JsonResponse for Pipeline 1 (Standard Hiring Flow):" -ForegroundColor Green
    Write-Host $dataset1.Tables[1].Rows[0][0] -ForegroundColor Yellow

    # Test Pipeline 2
    $command2 = $connection.CreateCommand()
    $command2.CommandText = "EXEC USP_GetPipelineDashboard @PipelineId=2"
    $adapter2 = New-Object System.Data.SqlClient.SqlDataAdapter($command2)
    $dataset2 = New-Object System.Data.DataSet
    [void]$adapter2.Fill($dataset2)
    Write-Host "JsonResponse for Pipeline 2 (Software Engineer Pipeline):" -ForegroundColor Green
    Write-Host $dataset2.Tables[1].Rows[0][0] -ForegroundColor Yellow

} catch {
    Write-Error "Database error: $_"
} finally {
    $connection.Close()
}
