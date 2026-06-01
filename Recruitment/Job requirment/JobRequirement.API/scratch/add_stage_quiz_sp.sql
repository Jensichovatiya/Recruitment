IF EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[USP_GetStageQuizRequirements]') AND type in (N'P', N'PC'))
DROP PROCEDURE [dbo].[USP_GetStageQuizRequirements]
GO

CREATE PROCEDURE [dbo].[USP_GetStageQuizRequirements]
    @StageId INT
AS
BEGIN
    SET NOCOUNT ON;
    
    SELECT TOP 1 RequireQuiz, QuizId 
    FROM Tracket_Mapping_PipelineStage 
    WHERE StageId = @StageId 
    ORDER BY Id DESC;
END
GO
