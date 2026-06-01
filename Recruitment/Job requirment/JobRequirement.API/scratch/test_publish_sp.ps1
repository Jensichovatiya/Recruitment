$connString = "Server=localhost;Database=Job Recruitment;User Id=sa;Password=sys@123;TrustServerCertificate=True;"
$connection = New-Object System.Data.SqlClient.SqlConnection($connString)
try {
    $connection.Open()
    $cmd = $connection.CreateCommand()
    $cmd.CommandText = "EXEC Usp_PublishCareersSettings"
    $adapter = New-Object System.Data.SqlClient.SqlDataAdapter($cmd)
    $ds = New-Object System.Data.DataSet
    $adapter.Fill($ds) | Out-Null
    
    Write-Output "Dataset Tables Count: $($ds.Tables.Count)"
    for ($i = 0; $i -lt $ds.Tables.Count; $i++) {
        $t = $ds.Tables[$i]
        Write-Output "Table $i name: $($t.TableName)"
        Write-Output "Columns:"
        foreach ($c in $t.Columns) {
            Write-Output "  - $($c.ColumnName) ($($c.DataType))"
        }
        Write-Output "Rows Count: $($t.Rows.Count)"
        if ($t.Rows.Count -gt 0) {
            Write-Output "Row 0 data:"
            foreach ($c in $t.Columns) {
                Write-Output "  $($c.ColumnName) : $($t.Rows[0][$c.ColumnName])"
            }
        }
    }
} catch {
    Write-Error $_.Exception.Message
} finally {
    if ($connection.State -eq [System.Data.ConnectionState]::Open) {
        $connection.Close()
    }
}
