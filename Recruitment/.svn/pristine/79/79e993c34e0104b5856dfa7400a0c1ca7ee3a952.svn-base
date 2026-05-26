CREATE OR ALTER PROCEDURE [dbo].[USP_GetAllPipelines]
AS
BEGIN
    SET NOCOUNT ON;

    -- Table 0: Status
    SELECT 200 AS ResultStatus, 'Success' AS ResultMessage;

    -- Table 1: Pipelines (Distinct)
    SELECT DISTINCT
        p.PipelineId,
        p.PipelineName,
        p.IsDefault,
        p.CreatedDate
    FROM Tracket_Master_Pipeline p
    WHERE ISNULL(p.IsDeleted, 0) = 0;

    -- Table 2: All Stages
    SELECT DISTINCT
        m.PipelineId, 
        s.StageId, 
        s.StageName, 
        s.ColorCode, 
        m.DisplayOrder
    FROM Tracket_Mapping_PipelineStage m
    JOIN Tracket_Master_stage s ON m.StageId = s.StageId
    WHERE ISNULL(m.IsDeleted, 0) = 0
    ORDER BY m.PipelineId, m.DisplayOrder;

    -- Table 3: All Candidates (Current Stage)
    SELECT DISTINCT
        c.CandidateId,
        c.FirstName,
        c.LastName,
        c.Email,
        c.Rating,
        cs.StageId,
        c.JobId
    FROM Tracket_Master_Candidate c
    JOIN Tracket_Master_CandidateStage cs ON c.CandidateId = cs.CandidateId
    WHERE cs.IsCurrent = 1 AND ISNULL(c.IsDeleted, 0) = 0 AND ISNULL(cs.IsDeleted, 0) = 0;
END
GO
