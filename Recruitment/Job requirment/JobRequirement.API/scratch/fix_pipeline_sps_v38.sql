
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

-- 1. DROPDOWN API: usp_GetPipelineStageLookupsDDL
IF EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[usp_GetPipelineStageLookupsDDL]') AND type in (N'P', N'PC'))
DROP PROCEDURE [dbo].[usp_GetPipelineStageLookupsDDL]
GO

CREATE PROCEDURE [dbo].[usp_GetPipelineStageLookupsDDL]
AS
BEGIN
    SET NOCOUNT ON;

    -- Table 0: Master Stages
    SELECT StageId AS value, StageName AS label, ColorCode AS color FROM Tracket_Master_stage WHERE ISNULL(IsDeleted,0)=0;

    -- Table 1: Quizzes
    SELECT 1 AS value, 'Aptitude Test' AS label UNION ALL SELECT 2, 'Technical MCQ';

    -- Table 2: Employees/Approvers
    SELECT 101 AS value, 'Admin User' AS label UNION ALL SELECT 102, 'Hiring Manager';

    -- Table 3: Email Templates
    SELECT 1 AS value, 'Application Received' AS label UNION ALL SELECT 2, 'Interview Invitation';
END
GO

-- 2. SAVE API: USP_AddEditPipeline
IF EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[USP_AddEditPipeline]') AND type in (N'P', N'PC'))
DROP PROCEDURE [dbo].[USP_AddEditPipeline]
GO

CREATE PROCEDURE [dbo].[USP_AddEditPipeline]
    @JsonData NVARCHAR(MAX)
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        DECLARE @PipelineId BIGINT, @Name NVARCHAR(200), @Description NVARCHAR(MAX), @IsDefault BIT;
        DECLARE @DefaultSlaHours INT, @AutoRejectAfterDays INT, @EnableSlaAlerts BIT, @EnableAutoReject BIT;
        DECLARE @EmailOnStageChange BIT, @NotifyHiringManager BIT, @DailyPipelineDigest BIT;
        DECLARE @MinScoreToAdvance INT, @AutoRejectBelowScore INT, @WeightedScoring BIT, @RequireFeedbackPerStage BIT;

        -- Parse JSON Header
        SELECT 
            @PipelineId = JSON_VALUE(@JsonData, '$.pipelineId'),
            @Name = JSON_VALUE(@JsonData, '$.name'),
            @Description = JSON_VALUE(@JsonData, '$.description'),
            @IsDefault = ISNULL(CAST(JSON_VALUE(@JsonData, '$.isDefaultPipeline') AS BIT), 0),
            @DefaultSlaHours = JSON_VALUE(@JsonData, '$.defaultSlaHours'),
            @AutoRejectAfterDays = JSON_VALUE(@JsonData, '$.autoRejectAfterDays'),
            @EnableSlaAlerts = ISNULL(CAST(JSON_VALUE(@JsonData, '$.enableSlaAlerts') AS BIT), 0),
            @EnableAutoReject = ISNULL(CAST(JSON_VALUE(@JsonData, '$.enableAutoReject') AS BIT), 0),
            @EmailOnStageChange = ISNULL(CAST(JSON_VALUE(@JsonData, '$.emailOnStageChange') AS BIT), 0),
            @NotifyHiringManager = ISNULL(CAST(JSON_VALUE(@JsonData, '$.notifyHiringManager') AS BIT), 0),
            @DailyPipelineDigest = ISNULL(CAST(JSON_VALUE(@JsonData, '$.dailyPipelineDigest') AS BIT), 0),
            @MinScoreToAdvance = JSON_VALUE(@JsonData, '$.minScoreToAdvance'),
            @AutoRejectBelowScore = JSON_VALUE(@JsonData, '$.autoRejectBelowScore'),
            @WeightedScoring = ISNULL(CAST(JSON_VALUE(@JsonData, '$.weightedScoring') AS BIT), 0),
            @RequireFeedbackPerStage = ISNULL(CAST(JSON_VALUE(@JsonData, '$.requireFeedbackPerStage') AS BIT), 0);

        IF @PipelineId > 0
        BEGIN
            UPDATE Tracket_Master_Pipeline SET 
                Name = @Name, Description = @Description, IsDefaultPipeline = @IsDefault,
                DefaultSlaHours = @DefaultSlaHours, AutoRejectAfterDays = @AutoRejectAfterDays,
                EnableSlaAlerts = @EnableSlaAlerts, EnableAutoReject = @EnableAutoReject,
                EmailOnStageChange = @EmailOnStageChange, NotifyHiringManager = @NotifyHiringManager,
                DailyPipelineDigest = @DailyPipelineDigest, MinScoreToAdvance = @MinScoreToAdvance,
                AutoRejectBelowScore = @AutoRejectBelowScore, WeightedScoring = @WeightedScoring,
                RequireFeedbackPerStage = @RequireFeedbackPerStage,
                UpdatedDate = GETDATE()
            WHERE PipelineId = @PipelineId;
        END
        ELSE
        BEGIN
            INSERT INTO Tracket_Master_Pipeline (Name, Description, IsDefaultPipeline, DefaultSlaHours, AutoRejectAfterDays, EnableSlaAlerts, EnableAutoReject, EmailOnStageChange, NotifyHiringManager, DailyPipelineDigest, MinScoreToAdvance, AutoRejectBelowScore, WeightedScoring, RequireFeedbackPerStage, CreatedDate, IsDeleted)
            VALUES (@Name, @Description, @IsDefault, @DefaultSlaHours, @AutoRejectAfterDays, @EnableSlaAlerts, @EnableAutoReject, @EmailOnStageChange, @NotifyHiringManager, @DailyPipelineDigest, @MinScoreToAdvance, @AutoRejectBelowScore, @WeightedScoring, @RequireFeedbackPerStage, GETDATE(), 0);
            SET @PipelineId = SCOPE_IDENTITY();
        END

        -- If default, unset others
        IF @IsDefault = 1
            UPDATE Tracket_Master_Pipeline SET IsDefaultPipeline = 0 WHERE PipelineId <> @PipelineId;

        -- Return Success
        SELECT 200 AS ResultStatus, 'Pipeline saved successfully' AS ResultMessage;
        
        -- Return Data
        EXEC USP_GetPipelineById @PipelineId;

    END TRY
    BEGIN CATCH
        SELECT 500 AS ResultStatus, ERROR_MESSAGE() AS ResultMessage;
    END CATCH
END
GO
