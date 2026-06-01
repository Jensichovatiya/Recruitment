$connectionString = "Server=192.168.1.27;Database=Job Recruitment;User Id=sa;Password=sys@123;TrustServerCertificate=True;"
$connection = New-Object System.Data.SqlClient.SqlConnection($connectionString)

try {
    $connection.Open()
    $command = $connection.CreateCommand()
    
    $command.CommandText = "SELECT PipelineId, Name, IsDefaultPipeline, IsDeleted FROM Tracket_Master_Pipeline"
    $reader = $command.ExecuteReader()
    Write-Host "Pipelines in Tracket_Master_Pipeline:" -ForegroundColor Green
    while ($reader.Read()) {
        Write-Host "  PipelineId: $($reader.GetValue(0)) - Name: $($reader.GetValue(1)) - IsDefault: $($reader.GetValue(2)) - IsDeleted: $($reader.GetValue(3))" -ForegroundColor Yellow
    }
    $reader.Close()

} catch {
    Write-Error $_
} finally {
    $connection.Close()
}
