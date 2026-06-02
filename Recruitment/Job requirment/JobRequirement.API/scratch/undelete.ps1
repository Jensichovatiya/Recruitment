$connectionString = "Server=192.168.1.27;Database=Job Recruitment;User Id=sa;Password=sys@123;TrustServerCertificate=True;"
$connection = New-Object System.Data.SqlClient.SqlConnection($connectionString)

try {
    $connection.Open()
    
    # 1. Undelete Pipeline 4
    Write-Host "Undeleting Pipeline 4..." -ForegroundColor Cyan
    $cmd = $connection.CreateCommand()
    $cmd.CommandText = "UPDATE Tracket_Master_Pipeline SET IsDeleted = 0 WHERE PipelineId = 4"
    $rowsAffected = $cmd.ExecuteNonQuery()
    Write-Host "Undeleted: $rowsAffected pipeline row(s) updated." -ForegroundColor Green

    # 2. Clean up soft-deleted mappings to prevent bloating
    Write-Host "Cleaning up soft-deleted stage mappings..." -ForegroundColor Cyan
    $cmd2 = $connection.CreateCommand()
    $cmd2.CommandText = "DELETE FROM Tracket_Mapping_PipelineStage WHERE IsDeleted = 1"
    $rows2 = $cmd2.ExecuteNonQuery()
    Write-Host "Deleted: $rows2 soft-deleted mapping rows." -ForegroundColor Green

    # 3. Clean up active duplicates
    Write-Host "Cleaning up active duplicates..." -ForegroundColor Cyan
    $cmd3 = $connection.CreateCommand()
    $cmd3.CommandText = @"
WITH CTE AS (
    SELECT 
        MappingId,
        ROW_NUMBER() OVER(PARTITION BY PipelineId, StageId ORDER BY MappingId DESC) as RowNum
    FROM Tracket_Mapping_PipelineStage
)
DELETE FROM Tracket_Mapping_PipelineStage 
WHERE MappingId IN (SELECT MappingId FROM CTE WHERE RowNum > 1);
"@
    $rows3 = $cmd3.ExecuteNonQuery()
    Write-Host "Deleted: $rows3 duplicate active mapping rows." -ForegroundColor Green

} catch {
    Write-Error "Database error: $_"
} finally {
    $connection.Close()
}
