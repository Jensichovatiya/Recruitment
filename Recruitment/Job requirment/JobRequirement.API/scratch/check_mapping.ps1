$connectionString = "Server=192.168.1.27;Database=Job Recruitment;User Id=sa;Password=sys@123;TrustServerCertificate=True;"
$connection = New-Object System.Data.SqlClient.SqlConnection($connectionString)

try {
    $connection.Open()
    $command = $connection.CreateCommand()
    $command.CommandText = "SELECT MappingId, PipelineId, StageId, DisplayOrder, IsDeleted, CreatedDate FROM Tracket_Mapping_PipelineStage WHERE PipelineId = 4"
    $adapter = New-Object System.Data.SqlClient.SqlDataAdapter($command)
    $dataset = New-Object System.Data.DataSet
    [void]$adapter.Fill($dataset)

    Write-Host "Mapping table rows for Pipeline 4:" -ForegroundColor Green
    $table = $dataset.Tables[0]
    foreach ($row in $table.Rows) {
        Write-Host "MappingId: $($row['MappingId']) | PipelineId: $($row['PipelineId']) | StageId: $($row['StageId']) | DisplayOrder: $($row['DisplayOrder']) | IsDeleted: $($row['IsDeleted']) | CreatedDate: $($row['CreatedDate'])"
    }

} catch {
    Write-Error "Database error: $_"
} finally {
    $connection.Close()
}
