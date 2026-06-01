$connectionString = "Server=192.168.1.27;Database=Job Recruitment;User Id=sa;Password=sys@123;TrustServerCertificate=True;"
$connection = New-Object System.Data.SqlClient.SqlConnection($connectionString)

$jsonData = '{
    "pipelineId": 4,
    "name": "Standard Hiring Flow",
    "description": "Default pipeline",
    "isDefaultPipeline": true,
    "defaultSlaHours": 24,
    "autoRejectAfterDays": 0,
    "stages": [
        {
            "pipelineId": 4,
            "stageId": 1,
            "name": "Applied",
            "colorCode": "#3b82f6",
            "displayOrder": 1,
            "slaHours": 5,
            "autoRejectDays": 0,
            "requireQuiz": false,
            "requireInterview": false,
            "requireApproval": false,
            "autoEmail": false
        },
        {
            "pipelineId": 4,
            "stageId": 2,
            "name": "Screening",
            "colorCode": "#eab308",
            "displayOrder": 2,
            "slaHours": 24,
            "autoRejectDays": 0,
            "requireQuiz": false,
            "requireInterview": false,
            "requireApproval": false,
            "autoEmail": false
        }
    ]
}'

try {
    $connection.Open()
    Write-Host "Connected successfully!" -ForegroundColor Green

    $command = $connection.CreateCommand()
    $command.CommandText = "EXEC USP_AddEditPipeline @JsonData = @json"
    
    $param = $command.Parameters.Add("@json", [System.Data.SqlDbType]::NVarChar)
    $param.Value = $jsonData

    $adapter = New-Object System.Data.SqlClient.SqlDataAdapter($command)
    $dataset = New-Object System.Data.DataSet
    [void]$adapter.Fill($dataset)

    Write-Host "Result sets count: $($dataset.Tables.Count)"
    if ($dataset.Tables.Count -gt 0) {
        $statusTable = $dataset.Tables[0]
        if ($statusTable.Rows.Count -gt 0) {
            $status = $statusTable.Rows[0]["ResultStatus"]
            $msg = $statusTable.Rows[0]["ResultMessage"]
            Write-Host "Status: $status"
            Write-Host "Message: $msg"
        }
    }
} catch {
    Write-Error "Database error: $_"
} finally {
    $connection.Close()
}
