[System.Net.ServicePointManager]::SecurityProtocol = [System.Net.SecurityProtocolType]::Tls12
# Ignore SSL certificates
if (-not ([System.Net.ServicePointManager]::ServerCertificateValidationCallback)) {
    [System.Net.ServicePointManager]::ServerCertificateValidationCallback = { $true }
}

$res = Invoke-RestMethod -Uri 'http://localhost:55462/api/Pipeline/GetAllPipelines' -Method Get
$pipe1 = $res.data | Where-Object { $_.pipelineId -eq 1 }
$pipe1.stages | ConvertTo-Json -Depth 5
