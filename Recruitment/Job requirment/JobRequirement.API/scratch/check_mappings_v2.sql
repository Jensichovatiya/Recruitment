
SELECT MappingId, PipelineId, StageId, DisplayOrder FROM Tracket_Mapping_PipelineStage WHERE ISNULL(IsDeleted, 0) = 0;
GO
