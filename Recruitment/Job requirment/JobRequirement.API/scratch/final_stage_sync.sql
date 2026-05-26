
UPDATE Tracket_Mapping_PipelineStage SET StageId = 1 WHERE PipelineId = 1 AND StageId = 101 AND ISNULL(IsDeleted, 0) = 0;
GO
