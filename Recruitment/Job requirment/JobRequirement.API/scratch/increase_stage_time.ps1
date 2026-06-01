$connectionString = "Server=192.168.1.27;Database=Job Recruitment;User Id=sa;Password=sys@123;TrustServerCertificate=True;"
$connection = New-Object System.Data.SqlClient.SqlConnection($connectionString)

try {
    $connection.Open()
    $command = $connection.CreateCommand()
    
    # Let's set some candidates' stage CreatedDate to 5 days ago to increase the average time
    $command.CommandText = @"
-- Update active candidate stages to be 5 days old
UPDATE Tracket_Master_CandidateStage
SET CreatedDate = DATEADD(DAY, -5, GETDATE())
WHERE CandidateStageId IN (
    SELECT TOP 3 CandidateStageId 
    FROM Tracket_Master_CandidateStage 
    WHERE IsCurrent = 1 AND ISNULL(IsDeleted, 0) = 0
);

-- Update some other active stages to be 12 days old for variation
UPDATE Tracket_Master_CandidateStage
SET CreatedDate = DATEADD(DAY, -12, GETDATE())
WHERE CandidateStageId IN (
    SELECT TOP 2 CandidateStageId 
    FROM Tracket_Master_CandidateStage 
    WHERE IsCurrent = 1 AND ISNULL(IsDeleted, 0) = 0
      AND CandidateStageId NOT IN (
          SELECT TOP 3 CandidateStageId 
          FROM Tracket_Master_CandidateStage 
          WHERE IsCurrent = 1 AND ISNULL(IsDeleted, 0) = 0
      )
);
"@
    $rowsAffected = $command.ExecuteNonQuery()
    Write-Host "Updated $rowsAffected candidate stage records to simulate older candidate durations!" -ForegroundColor Green

} catch {
    Write-Error "Database error: $_"
} finally {
    $connection.Close()
}
