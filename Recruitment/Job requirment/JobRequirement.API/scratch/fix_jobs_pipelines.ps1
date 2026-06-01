$connectionString = "Server=192.168.1.27;Database=Job Recruitment;User Id=sa;Password=sys@123;TrustServerCertificate=True;"
$connection = New-Object System.Data.SqlClient.SqlConnection($connectionString)

try {
    $connection.Open()
    $command = $connection.CreateCommand()
    
    # 1. Insert missing Job IDs into Tracket_Master_job, and assign them to Pipeline ID 1
    # 2. Update existing jobs to use Pipeline ID 1
    $command.CommandText = @"
-- Turn identity insert on if JobId is identity, else regular insert
IF OBJECTPROPERTY(OBJECT_ID('Tracket_Master_job'), 'TableHasIdentity') = 1
    SET IDENTITY_INSERT Tracket_Master_job ON;

INSERT INTO Tracket_Master_job (JobId, JobTitle, JobPipelineId, CreatedDate, IsDeleted)
SELECT DISTINCT c.JobId, 'Simulated Job ' + CAST(c.JobId AS NVARCHAR(10)), 1, GETDATE(), 0
FROM Tracket_Master_Candidate c
LEFT JOIN Tracket_Master_job j ON c.JobId = j.JobId
WHERE j.JobId IS NULL AND c.JobId IS NOT NULL AND c.JobId > 0;

IF OBJECTPROPERTY(OBJECT_ID('Tracket_Master_job'), 'TableHasIdentity') = 1
    SET IDENTITY_INSERT Tracket_Master_job OFF;

-- Update all jobs to use Pipeline ID 1 so that the average time calculation matches
UPDATE Tracket_Master_job 
SET JobPipelineId = 1 
WHERE JobPipelineId IS NULL OR JobPipelineId = 0;
"@
    $rowsAffected = $command.ExecuteNonQuery()
    Write-Host "Database update completed! Rows affected: $rowsAffected" -ForegroundColor Green

} catch {
    Write-Error "Database error: $_"
} finally {
    $connection.Close()
}
