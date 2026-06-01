$connectionString = "Server=192.168.1.27;Database=Job Recruitment;User Id=sa;Password=sys@123;TrustServerCertificate=True;"
$connection = New-Object System.Data.SqlClient.SqlConnection($connectionString)

try {
    $connection.Open()
    $command = $connection.CreateCommand()
    
    # 1. Check total candidate count
    $command.CommandText = "SELECT COUNT(*) FROM Tracket_Master_Candidate WHERE ISNULL(IsDeleted, 0) = 0"
    $total = $command.ExecuteScalar()
    Write-Host "Total candidates in DB: $total" -ForegroundColor Green

    # 2. Check how many have CurrentStageId set
    $command.CommandText = "SELECT COUNT(*) FROM Tracket_Master_Candidate WHERE CurrentStageId IS NOT NULL AND ISNULL(IsDeleted, 0) = 0"
    $withStageId = $command.ExecuteScalar()
    Write-Host "Candidates with CurrentStageId populated: $withStageId" -ForegroundColor Green

    # 3. Check what stage IDs are in CurrentStageId
    $command.CommandText = "SELECT CurrentStageId, COUNT(*) FROM Tracket_Master_Candidate WHERE ISNULL(IsDeleted, 0) = 0 GROUP BY CurrentStageId"
    $reader = $command.ExecuteReader()
    Write-Host "CurrentStageId groupings:" -ForegroundColor Green
    while ($reader.Read()) {
        $stageVal = if ($reader.IsDBNull(0)) { "NULL" } else { $reader.GetValue(0) }
        Write-Host "  StageId $stageVal counts: $($reader.GetValue(1)) candidates" -ForegroundColor Yellow
    }
    $reader.Close()

    # 4. Check Tracket_Master_CandidateStage counts
    $command.CommandText = "SELECT StageId, COUNT(*) FROM Tracket_Master_CandidateStage WHERE IsCurrent = 1 AND ISNULL(IsDeleted, 0) = 0 GROUP BY StageId"
    $reader = $command.ExecuteReader()
    Write-Host "CandidateStage table current active stages:" -ForegroundColor Green
    while ($reader.Read()) {
        Write-Host "  StageId $($reader.GetValue(0)) counts: $($reader.GetValue(1)) candidates" -ForegroundColor Yellow
    }
    $reader.Close()

} catch {
    Write-Error $_
} finally {
    $connection.Close()
}
