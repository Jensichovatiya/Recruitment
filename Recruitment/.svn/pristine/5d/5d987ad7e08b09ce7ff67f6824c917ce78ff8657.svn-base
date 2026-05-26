
-- Script to populate missing pipeline stages
-- We will add "Applied", "Screening", and "Phone Interview" to all pipelines that have 0 stages.

INSERT INTO Tracket_Mapping_PipelineStage (PipelineId, StageId, DisplayOrder, IsDeleted, CreatedBy, CreatedDate)
SELECT p.PipelineId, s.StageId, s.SortOrder, 0, 'System', GETDATE()
FROM Tracket_Master_Pipeline p
CROSS JOIN (
    SELECT 1 AS StageId, 1 AS SortOrder UNION ALL
    SELECT 2 AS StageId, 2 AS SortOrder UNION ALL
    SELECT 3 AS StageId, 3 AS SortOrder
) s
WHERE NOT EXISTS (SELECT 1 FROM Tracket_Mapping_PipelineStage m WHERE m.PipelineId = p.PipelineId AND ISNULL(m.IsDeleted, 0) = 0)
AND ISNULL(p.IsDeleted, 0) = 0;

-- Also update Pipeline 1 if it only has 1 stage
IF (SELECT COUNT(*) FROM Tracket_Mapping_PipelineStage WHERE PipelineId = 1 AND ISNULL(IsDeleted, 0) = 0) = 1
BEGIN
    INSERT INTO Tracket_Mapping_PipelineStage (PipelineId, StageId, DisplayOrder, IsDeleted, CreatedBy, CreatedDate)
    VALUES 
    (1, 2, 2, 0, 'System', GETDATE()),
    (1, 3, 3, 0, 'System', GETDATE());
END

GO
