$connectionString = "Server=192.168.1.27;Database=Job Recruitment;User Id=sa;Password=sys@123;TrustServerCertificate=True;"
$connection = New-Object System.Data.SqlClient.SqlConnection($connectionString)

try {
    $connection.Open()
    $cmd = $connection.CreateCommand()
    $cmd.CommandText = "SELECT CAST('true' AS BIT) AS TestTrue, CAST('false' AS BIT) AS TestFalse"
    $adapter = New-Object System.Data.SqlClient.SqlDataAdapter($cmd)
    $dataset = New-Object System.Data.DataSet
    [void]$adapter.Fill($dataset)
    Write-Host "Casting successful!" -ForegroundColor Green
} catch {
    Write-Error "Cast failed: $_"
} finally {
    $connection.Close()
}
