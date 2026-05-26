
SELECT p.PipelineId, p.Name, p.IsDeleted, 
       (SELECT COUNT(*) FROM Tracket_Mapping_PipelineStage m WHERE m.PipelineId = p.PipelineId AND ISNULL(m.IsDeleted, 0) = 0) as StageCount
FROM Tracket_Master_Pipeline p
ORDER BY p.CreatedDate DESC;
GO
