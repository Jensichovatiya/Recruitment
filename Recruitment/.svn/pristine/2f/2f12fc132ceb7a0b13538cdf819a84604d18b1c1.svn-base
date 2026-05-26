
-- Manual fix for TEST pipeline stages
DECLARE @PID BIGINT = (SELECT TOP 1 PipelineId FROM Tracket_Master_Pipeline WHERE Name = 'TEST' AND IsDeleted = 0 ORDER BY CreatedDate DESC);

IF @PID IS NOT NULL
BEGIN
    PRINT 'Found TEST Pipeline ID: ' + CAST(@PID AS VARCHAR);
    
    -- Delete old mappings
    DELETE FROM Tracket_Mapping_PipelineStage WHERE PipelineId = @PID;
    
    -- Add 3 standard stages
    INSERT INTO Tracket_Mapping_PipelineStage (PipelineId, StageId, DisplayOrder, IsDeleted, CreatedBy, CreatedDate)
    VALUES 
    (@PID, 1, 1, 0, 'ManualFix', GETDATE()),
    (@PID, 2, 2, 0, 'ManualFix', GETDATE()),
    (@PID, 3, 3, 0, 'ManualFix', GETDATE());
    
    PRINT 'Added 3 stages to TEST pipeline';
END
ELSE
BEGIN
    PRINT 'TEST Pipeline not found';
END
GO
