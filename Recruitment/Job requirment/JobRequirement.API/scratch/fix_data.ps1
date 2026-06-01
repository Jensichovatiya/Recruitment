$connectionString = "Server=192.168.1.27;Database=Job Recruitment;User Id=sa;Password=sys@123;TrustServerCertificate=True;"
$connection = New-Object System.Data.SqlClient.SqlConnection($connectionString)

try {
    $connection.Open()
    $command = $connection.CreateCommand()
    
    # 1. Update Job 10003 to point to Pipeline 1
    $command.CommandText = "UPDATE Tracket_Master_job SET JobPipelineId = 1 WHERE JobId = 10003"
    $rowsJob = $command.ExecuteNonQuery()
    Write-Host "Updated Job 10003 Pipeline: $rowsJob row(s) updated." -ForegroundColor Green

    # 2. Update all candidates to belong to Job 10003
    $command.CommandText = "UPDATE Tracket_Master_Candidate SET JobId = 10003 WHERE ISNULL(IsDeleted, 0) = 0"
    $rowsCand = $command.ExecuteNonQuery()
    Write-Host "Updated Candidates JobId: $rowsCand row(s) updated." -ForegroundColor Green

} catch {
    Write-Error $_
} finally {
    $connection.Close()
}
