$connectionString = "Server=192.168.1.27;Database=Job Recruitment;User Id=sa;Password=sys@123;TrustServerCertificate=True;"
$connection = New-Object System.Data.SqlClient.SqlConnection($connectionString)

try {
    $connection.Open()
    $command = $connection.CreateCommand()
    $command.CommandText = "SELECT PipelineId, Name, IsDefaultPipeline, IsDeleted FROM Tracket_Master_Pipeline"
    $adapter = New-Object System.Data.SqlClient.SqlDataAdapter($command)
    $dataset = New-Object System.Data.DataSet
    [void]$adapter.Fill($dataset)

    Write-Host "Master Pipelines:" -ForegroundColor Green
    $table = $dataset.Tables[0]
    foreach ($row in $table.Rows) {
        Write-Host "PipelineId: $($row['PipelineId']) | Name: $($row['Name']) | IsDefault: $($row['IsDefaultPipeline']) | IsDeleted: $($row['IsDeleted'])"
    }

} catch {
    Write-Error "Database error: $_"
} finally {
    $connection.Close()
}
