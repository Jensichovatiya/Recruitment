$connectionString = "Server=192.168.1.27;Database=Job Recruitment;User Id=sa;Password=sys@123;TrustServerCertificate=True;"
$connection = New-Object System.Data.SqlClient.SqlConnection($connectionString)

try {
    $connection.Open()
    $command = $connection.CreateCommand()
    $command.CommandText = @"
SELECT PipelineId, Name, IsDefaultPipeline, IsDeleted FROM Tracket_Master_Pipeline;
SELECT m.MappingId, m.PipelineId, m.StageId, s.StageName, m.DisplayOrder, m.IsDeleted, m.SlaHours, m.AutoRejectDays, m.RequireQuiz, m.QuizId, m.RequireInterview, m.InterviewType, m.RequireApproval, m.Approver, m.AutoEmail, m.EmailTemplate
FROM Tracket_Mapping_PipelineStage m
JOIN Tracket_Master_stage s ON m.StageId = s.StageId;
"@
    $adapter = New-Object System.Data.SqlClient.SqlDataAdapter($command)
    $dataset = New-Object System.Data.DataSet
    [void]$adapter.Fill($dataset)

    Write-Host "--- Pipelines ---" -ForegroundColor Green
    foreach ($row in $dataset.Tables[0].Rows) {
        Write-Host "Id: $($row['PipelineId']) | Name: $($row['Name']) | Default: $($row['IsDefaultPipeline']) | IsDeleted: $($row['IsDeleted'])"
    }

    Write-Host "`n--- Mappings ---" -ForegroundColor Green
    foreach ($row in $dataset.Tables[1].Rows) {
        Write-Host "MappingId: $($row['MappingId']) | PipeId: $($row['PipelineId']) | StageId: $($row['StageId']) | Name: $($row['StageName']) | Order: $($row['DisplayOrder']) | IsDeleted: $($row['IsDeleted'])"
        Write-Host "  SLA: $($row['SlaHours']) | AutoReject: $($row['AutoRejectDays']) | ReqQuiz: $($row['RequireQuiz']) ($($row['QuizId']))"
        Write-Host "  ReqInt: $($row['RequireInterview']) ($($row['InterviewType'])) | ReqAppr: $($row['RequireApproval']) ($($row['Approver']))"
        Write-Host "  AutoEmail: $($row['AutoEmail']) ($($row['EmailTemplate']))"
        Write-Host "---------------------------"
    }

} catch {
    Write-Error "Database error: $_"
} finally {
    $connection.Close()
}
