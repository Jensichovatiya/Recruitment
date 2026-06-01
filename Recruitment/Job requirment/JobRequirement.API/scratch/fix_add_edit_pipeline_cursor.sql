USE [Job Recruitment]
GO
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE OR ALTER PROCEDURE [dbo].[USP_AddEditPipeline]
    @JsonData NVARCHAR(MAX)
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        DECLARE @PipelineId BIGINT, @Name NVARCHAR(200), @Description NVARCHAR(MAX), @IsDefault BIT;
        DECLARE @DefaultSlaHours INT, @AutoRejectAfterDays INT, @EnableSlaAlerts BIT, @EnableAutoReject BIT;
        DECLARE @EmailOnStageChange BIT, @NotifyHiringManager BIT, @DailyPipelineDigest BIT;
        DECLARE @MinScoreToAdvance INT, @AutoRejectBelowScore INT, @WeightedScoring BIT, @RequireFeedbackPerStage BIT;

        -- Parse JSON Header with Fallbacks for non-nullable columns (supporting both camelCase and PascalCase)
        SELECT 
            @PipelineId = ISNULL(CAST(COALESCE(JSON_VALUE(@JsonData, '$.pipelineId'), JSON_VALUE(@JsonData, '$.PipelineId'), '0') AS BIGINT), 0),
            @Name = COALESCE(JSON_VALUE(@JsonData, '$.name'), JSON_VALUE(@JsonData, '$.Name'), JSON_VALUE(@JsonData, '$.pipelineName'), ''),
            @Description = COALESCE(JSON_VALUE(@JsonData, '$.description'), JSON_VALUE(@JsonData, '$.Description'), ''),
            @IsDefault = ISNULL(CAST(COALESCE(JSON_VALUE(@JsonData, '$.isDefaultPipeline'), JSON_VALUE(@JsonData, '$.IsDefaultPipeline'), JSON_VALUE(@JsonData, '$.isDefault'), '0') AS BIT), 0),
            
            -- Fallback to 24 hours if NULL
            @DefaultSlaHours = ISNULL(CAST(COALESCE(JSON_VALUE(@JsonData, '$.defaultSlaHours'), JSON_VALUE(@JsonData, '$.DefaultSlaHours')) AS INT), 24),
            -- Fallback to 0 if NULL
            @AutoRejectAfterDays = ISNULL(CAST(COALESCE(JSON_VALUE(@JsonData, '$.autoRejectAfterDays'), JSON_VALUE(@JsonData, '$.AutoRejectAfterDays')) AS INT), 0),
            
            @EnableSlaAlerts = ISNULL(CAST(COALESCE(JSON_VALUE(@JsonData, '$.enableSlaAlerts'), JSON_VALUE(@JsonData, '$.EnableSlaAlerts')) AS BIT), 0),
            @EnableAutoReject = ISNULL(CAST(COALESCE(JSON_VALUE(@JsonData, '$.enableAutoReject'), JSON_VALUE(@JsonData, '$.EnableAutoReject')) AS BIT), 0),
            @EmailOnStageChange = ISNULL(CAST(COALESCE(JSON_VALUE(@JsonData, '$.emailOnStageChange'), JSON_VALUE(@JsonData, '$.EmailOnStageChange')) AS BIT), 0),
            @NotifyHiringManager = ISNULL(CAST(COALESCE(JSON_VALUE(@JsonData, '$.notifyHiringManager'), JSON_VALUE(@JsonData, '$.NotifyHiringManager')) AS BIT), 0),
            @DailyPipelineDigest = ISNULL(CAST(COALESCE(JSON_VALUE(@JsonData, '$.dailyPipelineDigest'), JSON_VALUE(@JsonData, '$.DailyPipelineDigest')) AS BIT), 0),
            
            -- Fallback to 0 if NULL
            @MinScoreToAdvance = ISNULL(CAST(COALESCE(JSON_VALUE(@JsonData, '$.minScoreToAdvance'), JSON_VALUE(@JsonData, '$.MinScoreToAdvance')) AS INT), 0),
            @AutoRejectBelowScore = ISNULL(CAST(COALESCE(JSON_VALUE(@JsonData, '$.autoRejectBelowScore'), JSON_VALUE(@JsonData, '$.AutoRejectBelowScore')) AS INT), 0),
            
            @WeightedScoring = ISNULL(CAST(COALESCE(JSON_VALUE(@JsonData, '$.weightedScoring'), JSON_VALUE(@JsonData, '$.WeightedScoring')) AS BIT), 0),
            @RequireFeedbackPerStage = ISNULL(CAST(COALESCE(JSON_VALUE(@JsonData, '$.requireFeedbackPerStage'), JSON_VALUE(@JsonData, '$.RequireFeedbackPerStage')) AS BIT), 0);

        -- Insert or Update Pipeline Header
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

        -- ============================================================
        -- SAVE STAGES (Mapping and Master)
        -- ============================================================
        
        -- 1. Mark existing mappings as deleted (Soft Delete to rebuild)
        UPDATE Tracket_Mapping_PipelineStage SET IsDeleted = 1 WHERE PipelineId = @PipelineId;

        -- 2. Cursor to loop through JSON stages (supporting camelCase and PascalCase keys)
        DECLARE stage_cursor CURSOR FOR 
        SELECT 
            COALESCE(JSON_VALUE(s.value, '$.stageId'), JSON_VALUE(s.value, '$.StageId'), JSON_VALUE(s.value, '$.id'), '0') AS StageId,
            COALESCE(JSON_VALUE(s.value, '$.name'), JSON_VALUE(s.value, '$.Name'), JSON_VALUE(s.value, '$.stageName'), '') AS StageName,
            COALESCE(JSON_VALUE(s.value, '$.colorCode'), JSON_VALUE(s.value, '$.ColorCode'), JSON_VALUE(s.value, '$.color'), '#2196F3') AS ColorCode,
            ISNULL(CAST(COALESCE(JSON_VALUE(s.value, '$.displayOrder'), JSON_VALUE(s.value, '$.DisplayOrder'), JSON_VALUE(s.value, '$.order'), '0') AS INT), 0) AS OrderNo,
            CAST(COALESCE(JSON_VALUE(s.value, '$.slaHours'), JSON_VALUE(s.value, '$.SlaHours')) AS INT) AS SlaHours,
            CAST(COALESCE(JSON_VALUE(s.value, '$.autoRejectDays'), JSON_VALUE(s.value, '$.AutoRejectDays')) AS INT) AS AutoRejectDays,
            CAST(ISNULL(COALESCE(JSON_VALUE(s.value, '$.requireQuiz'), JSON_VALUE(s.value, '$.RequireQuiz')), '0') AS BIT) AS RequireQuiz,
            COALESCE(JSON_VALUE(s.value, '$.quizId'), JSON_VALUE(s.value, '$.QuizId')) AS QuizId,
            CAST(ISNULL(COALESCE(JSON_VALUE(s.value, '$.requireInterview'), JSON_VALUE(s.value, '$.RequireInterview')), '0') AS BIT) AS RequireInterview,
            COALESCE(JSON_VALUE(s.value, '$.interviewType'), JSON_VALUE(s.value, '$.InterviewType')) AS InterviewType,
            CAST(ISNULL(COALESCE(JSON_VALUE(s.value, '$.requireApproval'), JSON_VALUE(s.value, '$.RequireApproval')), '0') AS BIT) AS RequireApproval,
            COALESCE(JSON_VALUE(s.value, '$.approver'), JSON_VALUE(s.value, '$.Approver')) AS Approver,
            CAST(ISNULL(COALESCE(JSON_VALUE(s.value, '$.autoEmail'), JSON_VALUE(s.value, '$.AutoEmail')), '0') AS BIT) AS AutoEmail,
            COALESCE(JSON_VALUE(s.value, '$.emailTemplate'), JSON_VALUE(s.value, '$.EmailTemplate')) AS EmailTemplate
        FROM OPENJSON(@JsonData, CASE WHEN CHARINDEX('"stages"', @JsonData) > 0 THEN '$.stages' ELSE '$.Stages' END) AS s;

        OPEN stage_cursor;
        DECLARE @sId BIGINT, @sName NVARCHAR(100), @sColor NVARCHAR(50), @sOrder INT;
        DECLARE @sSlaHours INT, @sAutoRejectDays INT, @sRequireQuiz BIT, @sQuizId NVARCHAR(100);
        DECLARE @sRequireInterview BIT, @sInterviewType NVARCHAR(100), @sRequireApproval BIT, @sApprover NVARCHAR(100);
        DECLARE @sAutoEmail BIT, @sEmailTemplate NVARCHAR(100);

        FETCH NEXT FROM stage_cursor INTO 
            @sId, @sName, @sColor, @sOrder,
            @sSlaHours, @sAutoRejectDays, @sRequireQuiz, @sQuizId,
            @sRequireInterview, @sInterviewType, @sRequireApproval, @sApprover,
            @sAutoEmail, @sEmailTemplate;

        WHILE @@FETCH_STATUS = 0
        BEGIN
            DECLARE @actualStageId BIGINT = 0;
            
            -- Ensure stage exists in Tracket_Master_stage
            IF @sId > 0 AND EXISTS (SELECT 1 FROM Tracket_Master_stage WHERE StageId = @sId)
            BEGIN
                SET @actualStageId = @sId;
                UPDATE Tracket_Master_stage SET StageName = @sName, ColorCode = @sColor WHERE StageId = @sId;
            END
            ELSE
            BEGIN
                -- Check if stage with same name exists to reuse it
                SELECT TOP 1 @actualStageId = StageId FROM Tracket_Master_stage WHERE StageName = @sName AND ISNULL(IsDeleted,0) = 0;
                
                IF @actualStageId IS NULL OR @actualStageId = 0
                BEGIN
                    INSERT INTO Tracket_Master_stage (StageName, ColorCode, CreatedDate, IsDeleted)
                    VALUES (@sName, @sColor, GETDATE(), 0);
                    SET @actualStageId = SCOPE_IDENTITY();
                END
                ELSE
                BEGIN
                    UPDATE Tracket_Master_stage SET ColorCode = @sColor WHERE StageId = @actualStageId;
                END
            END

            -- Insert or Update mapping in Tracket_Mapping_PipelineStage (saving SLA, AutoReject, Requirements, Automations)
            IF EXISTS (SELECT 1 FROM Tracket_Mapping_PipelineStage WHERE PipelineId = @PipelineId AND StageId = @actualStageId)
            BEGIN
                UPDATE Tracket_Mapping_PipelineStage SET 
                    DisplayOrder = @sOrder,
                    SlaHours = @sSlaHours,
                    AutoRejectDays = @sAutoRejectDays,
                    RequireQuiz = @sRequireQuiz,
                    QuizId = @sQuizId,
                    RequireInterview = @sRequireInterview,
                    InterviewType = @sInterviewType,
                    RequireApproval = @sRequireApproval,
                    Approver = @sApprover,
                    AutoEmail = @sAutoEmail,
                    EmailTemplate = @sEmailTemplate,
                    IsDeleted = 0
                WHERE PipelineId = @PipelineId AND StageId = @actualStageId;
            END
            ELSE
            BEGIN
                INSERT INTO Tracket_Mapping_PipelineStage (
                    PipelineId, StageId, DisplayOrder, IsDeleted, CreatedDate,
                    SlaHours, AutoRejectDays, RequireQuiz, QuizId, RequireInterview, InterviewType, RequireApproval, Approver, AutoEmail, EmailTemplate
                )
                VALUES (
                    @PipelineId, @actualStageId, @sOrder, 0, GETDATE(),
                    @sSlaHours, @sAutoRejectDays, @sRequireQuiz, @sQuizId, @sRequireInterview, @sInterviewType, @sRequireApproval, @sApprover, @sAutoEmail, @sEmailTemplate
                );
            END

            FETCH NEXT FROM stage_cursor INTO 
                @sId, @sName, @sColor, @sOrder,
                @sSlaHours, @sAutoRejectDays, @sRequireQuiz, @sQuizId,
                @sRequireInterview, @sInterviewType, @sRequireApproval, @sApprover,
                @sAutoEmail, @sEmailTemplate;
        END

        CLOSE stage_cursor;
        DEALLOCATE stage_cursor;

        -- Return Success
        SELECT 200 AS ResultStatus, 'Pipeline saved successfully' AS ResultMessage;
        
        -- Return Data
        EXEC USP_GetPipelineById @PipelineId;

    END TRY
    BEGIN CATCH
        IF CURSOR_STATUS('global','stage_cursor') >= -1
        BEGIN
            CLOSE stage_cursor;
            DEALLOCATE stage_cursor;
        END
        SELECT 500 AS ResultStatus, ERROR_MESSAGE() AS ResultMessage;
    END CATCH
END
GO
