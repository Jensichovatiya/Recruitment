
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

IF EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[USP_AddEditPipeline]') AND type in (N'P', N'PC'))
DROP PROCEDURE [dbo].[USP_AddEditPipeline]
GO

CREATE PROCEDURE [dbo].[USP_AddEditPipeline]
    @JsonData NVARCHAR(MAX)
AS
BEGIN
    SET NOCOUNT ON;
    SET ANSI_NULLS ON;
    SET QUOTED_IDENTIFIER ON;
    
    BEGIN TRY
        DECLARE @PipelineId BIGINT, @Name NVARCHAR(255), @Description NVARCHAR(MAX), @IsDefault BIT, 
                @SlaHours INT, @AutoRejectDays INT, @EnableSla BIT, @EnableAutoReject BIT,
                @EmailOnStageChange BIT, @NotifyManager BIT, @DailyDigest BIT, @MinScore INT,
                @AutoRejectScore INT, @Weighted BIT, @FeedbackPerStage BIT, @UserBy NVARCHAR(100), @Source NVARCHAR(100);

        SELECT 
            @PipelineId = pipelineId,
            @Name = name,
            @Description = ISNULL(description, ''),
            @IsDefault = ISNULL(isDefaultPipeline, 0),
            @SlaHours = ISNULL(defaultSlaHours, 0),
            @AutoRejectDays = ISNULL(autoRejectAfterDays, 0),
            @EnableSla = ISNULL(enableSlaAlerts, 0),
            @EnableAutoReject = ISNULL(enableAutoReject, 0),
            @EmailOnStageChange = ISNULL(emailOnStageChange, 0),
            @NotifyManager = ISNULL(notifyHiringManager, 0),
            @DailyDigest = ISNULL(dailyPipelineDigest, 0),
            @MinScore = ISNULL(minScoreToAdvance, 0),
            @AutoRejectScore = ISNULL(autoRejectBelowScore, 0),
            @Weighted = ISNULL(weightedScoring, 0),
            @FeedbackPerStage = ISNULL(requireFeedbackPerStage, 0),
            @UserBy = userActionBy,
            @Source = sourceFrom
        FROM OPENJSON(@JsonData)
        WITH (
            pipelineId BIGINT,
            name NVARCHAR(255),
            description NVARCHAR(MAX),
            isDefaultPipeline BIT,
            defaultSlaHours INT,
            autoRejectAfterDays INT,
            enableSlaAlerts BIT,
            enableAutoReject BIT,
            emailOnStageChange BIT,
            notifyHiringManager BIT,
            dailyPipelineDigest BIT,
            minScoreToAdvance INT,
            autoRejectBelowScore INT,
            weightedScoring BIT,
            requireFeedbackPerStage BIT,
            userActionBy NVARCHAR(100),
            sourceFrom NVARCHAR(100)
        );

        IF @PipelineId = 0
        BEGIN
            INSERT INTO Tracket_Master_Pipeline (Name, Description, IsDefaultPipeline, DefaultSlaHours, AutoRejectAfterDays, EnableSlaAlerts, EnableAutoReject, EmailOnStageChange, NotifyHiringManager, DailyPipelineDigest, MinScoreToAdvance, AutoRejectBelowScore, WeightedScoring, RequireFeedbackPerStage, CreatedBy, CreatedDate, CreatedFrom, IsDeleted)
            VALUES (@Name, @Description, @IsDefault, @SlaHours, @AutoRejectDays, @EnableSla, @EnableAutoReject, @EmailOnStageChange, @NotifyManager, @DailyDigest, @MinScore, @AutoRejectScore, @Weighted, @FeedbackPerStage, @UserBy, GETDATE(), @Source, 0);
            
            SET @PipelineId = SCOPE_IDENTITY();
        END
        ELSE
        BEGIN
            UPDATE Tracket_Master_Pipeline
            SET Name = @Name,
                Description = @Description,
                IsDefaultPipeline = @IsDefault,
                DefaultSlaHours = @SlaHours,
                AutoRejectAfterDays = @AutoRejectDays,
                EnableSlaAlerts = @EnableSla,
                EnableAutoReject = @EnableAutoReject,
                EmailOnStageChange = @EmailOnStageChange,
                NotifyHiringManager = @NotifyManager,
                DailyPipelineDigest = @DailyDigest,
                MinScoreToAdvance = @MinScore,
                AutoRejectBelowScore = @AutoRejectScore,
                WeightedScoring = @Weighted,
                RequireFeedbackPerStage = @FeedbackPerStage,
                UpdatedBy = @UserBy,
                UpdatedDate = GETDATE(),
                UpdatedFrom = @Source
            WHERE PipelineId = @PipelineId;
        END

        -- Handle Stages
        UPDATE Tracket_Mapping_PipelineStage SET IsDeleted = 1 WHERE PipelineId = @PipelineId;

        INSERT INTO Tracket_Mapping_PipelineStage (PipelineId, StageId, DisplayOrder, IsDeleted, CreatedBy, CreatedDate)
        SELECT @PipelineId, stageId, [order], 0, @UserBy, GETDATE()
        FROM OPENJSON(@JsonData, '$.stages')
        WITH (
            stageId BIGINT,
            [order] INT
        );

        -- Table 0: Status
        SELECT 200 AS ResultStatus, 'Pipeline saved successfully' AS ResultMessage;

        -- Table 1: Data
        SELECT * FROM Tracket_Master_Pipeline WHERE PipelineId = @PipelineId;

    END TRY
    BEGIN CATCH
        SELECT 500 AS ResultStatus, ERROR_MESSAGE() AS ResultMessage;
    END CATCH
END
GO

IF EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[USP_GetPipelineTemplates]') AND type in (N'P', N'PC'))
DROP PROCEDURE [dbo].[USP_GetPipelineTemplates]
GO

CREATE PROCEDURE [dbo].[USP_GetPipelineTemplates]
AS
BEGIN
    SET NOCOUNT ON;
    SET ANSI_NULLS ON;
    SET QUOTED_IDENTIFIER ON;

    -- Table 0: Status
    SELECT 200 AS ResultStatus, 'Pipeline templates fetched successfully' AS ResultMessage;

    -- Table 1: Data
    SELECT (
        SELECT 
            p.PipelineId AS pipelineId,
            p.Name AS pipelineName,
            p.IsDefaultPipeline AS isDefault,
            (SELECT COUNT(*) FROM Tracket_Mapping_PipelineStage m WHERE m.PipelineId = p.PipelineId AND ISNULL(m.IsDeleted, 0) = 0) AS totalStages,
            (SELECT COUNT(*) FROM Tracket_Master_job j WHERE j.JobPipelineId = p.PipelineId AND ISNULL(j.IsDeleted, 0) = 0) AS jobsUsingCount,
            (
                SELECT 
                    s.StageId AS stageId,
                    s.StageName AS stageName,
                    s.ColorCode AS colorCode
                FROM Tracket_Mapping_PipelineStage m
                JOIN Tracket_Master_stage s ON m.StageId = s.StageId
                WHERE m.PipelineId = p.PipelineId AND ISNULL(m.IsDeleted, 0) = 0
                ORDER BY m.DisplayOrder
                FOR JSON PATH
            ) AS stages
        FROM Tracket_Master_Pipeline p
        WHERE ISNULL(p.IsDeleted, 0) = 0
        ORDER BY p.CreatedDate DESC
        FOR JSON PATH
    ) AS JsonData;
END
GO
