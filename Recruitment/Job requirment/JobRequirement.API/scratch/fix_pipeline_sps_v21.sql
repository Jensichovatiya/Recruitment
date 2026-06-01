
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

-- 1. SCHEMA UPDATE: Ensure Tracket_Mapping_PipelineStage has all advanced columns
IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID(N'[dbo].[Tracket_Mapping_PipelineStage]') AND name = 'SlaHours')
    ALTER TABLE [dbo].[Tracket_Mapping_PipelineStage] ADD [SlaHours] INT NULL;
IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID(N'[dbo].[Tracket_Mapping_PipelineStage]') AND name = 'AutoRejectDays')
    ALTER TABLE [dbo].[Tracket_Mapping_PipelineStage] ADD [AutoRejectDays] INT NULL;
IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID(N'[dbo].[Tracket_Mapping_PipelineStage]') AND name = 'RequireQuiz')
    ALTER TABLE [dbo].[Tracket_Mapping_PipelineStage] ADD [RequireQuiz] BIT NULL;
IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID(N'[dbo].[Tracket_Mapping_PipelineStage]') AND name = 'QuizId')
    ALTER TABLE [dbo].[Tracket_Mapping_PipelineStage] ADD [QuizId] NVARCHAR(100) NULL;
IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID(N'[dbo].[Tracket_Mapping_PipelineStage]') AND name = 'RequireInterview')
    ALTER TABLE [dbo].[Tracket_Mapping_PipelineStage] ADD [RequireInterview] BIT NULL;
IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID(N'[dbo].[Tracket_Mapping_PipelineStage]') AND name = 'InterviewType')
    ALTER TABLE [dbo].[Tracket_Mapping_PipelineStage] ADD [InterviewType] NVARCHAR(100) NULL;
IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID(N'[dbo].[Tracket_Mapping_PipelineStage]') AND name = 'RequireApproval')
    ALTER TABLE [dbo].[Tracket_Mapping_PipelineStage] ADD [RequireApproval] BIT NULL;
IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID(N'[dbo].[Tracket_Mapping_PipelineStage]') AND name = 'Approver')
    ALTER TABLE [dbo].[Tracket_Mapping_PipelineStage] ADD [Approver] NVARCHAR(100) NULL;
IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID(N'[dbo].[Tracket_Mapping_PipelineStage]') AND name = 'AutoEmail')
    ALTER TABLE [dbo].[Tracket_Mapping_PipelineStage] ADD [AutoEmail] BIT NULL;
IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID(N'[dbo].[Tracket_Mapping_PipelineStage]') AND name = 'EmailTemplate')
    ALTER TABLE [dbo].[Tracket_Mapping_PipelineStage] ADD [EmailTemplate] NVARCHAR(100) NULL;
GO

-- 2. USP_AddEditPipeline: Robust saving with multiple key support
IF EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[USP_AddEditPipeline]') AND type in (N'P', N'PC'))
DROP PROCEDURE [dbo].[USP_AddEditPipeline]
GO

CREATE PROCEDURE [dbo].[USP_AddEditPipeline]
    @JsonData NVARCHAR(MAX)
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        DECLARE @PipelineId BIGINT, @Name NVARCHAR(255), @IsDefault BIT, @UserBy NVARCHAR(100), @Description NVARCHAR(MAX);

        SELECT 
            @PipelineId = ISNULL(CAST(COALESCE(JSON_VALUE(@JsonData, '$.pipelineId'), JSON_VALUE(@JsonData, '$.PipelineId'), '0') AS BIGINT), 0),
            @Name = COALESCE(JSON_VALUE(@JsonData, '$.name'), JSON_VALUE(@JsonData, '$.Name'), JSON_VALUE(@JsonData, '$.pipelineName'), ''),
            @Description = COALESCE(JSON_VALUE(@JsonData, '$.description'), JSON_VALUE(@JsonData, '$.Description'), ''),
            @IsDefault = ISNULL(CAST(COALESCE(JSON_VALUE(@JsonData, '$.isDefaultPipeline'), JSON_VALUE(@JsonData, '$.IsDefaultPipeline'), '0') AS BIT), 0),
            @UserBy = ISNULL(COALESCE(JSON_VALUE(@JsonData, '$.userActionBy'), JSON_VALUE(@JsonData, '$.UserActionBy')), 'System');

        IF @PipelineId = 0
        BEGIN
            INSERT INTO Tracket_Master_Pipeline (Name, Description, IsDefaultPipeline, CreatedBy, CreatedDate, IsDeleted)
            VALUES (@Name, @Description, @IsDefault, @UserBy, GETDATE(), 0);
            SET @PipelineId = SCOPE_IDENTITY();
        END
        ELSE
        BEGIN
            UPDATE Tracket_Master_Pipeline 
            SET Name = @Name, Description = @Description, IsDefaultPipeline = @IsDefault, UpdatedBy = @UserBy, UpdatedDate = GETDATE(), IsDeleted = 0 
            WHERE PipelineId = @PipelineId;
        END

        DECLARE @InputStages TABLE (
            JsonId BIGINT, SName NVARCHAR(255), SColor NVARCHAR(50), SOrder INT,
            SlaHours INT, AutoRejectDays INT, RequireQuiz BIT, QuizId NVARCHAR(100),
            RequireInterview BIT, InterviewType NVARCHAR(100), RequireApproval BIT, Approver NVARCHAR(100),
            AutoEmail BIT, EmailTemplate NVARCHAR(100),
            TargetStageId BIGINT
        );

        INSERT INTO @InputStages (JsonId, SName, SColor, SOrder, SlaHours, AutoRejectDays, RequireQuiz, QuizId, RequireInterview, InterviewType, RequireApproval, Approver, AutoEmail, EmailTemplate)
        SELECT 
            ISNULL(CAST(COALESCE(JSON_VALUE(value, '$.StageId'), JSON_VALUE(value, '$.stageId'), JSON_VALUE(value, '$.id'), '0') AS BIGINT), 0),
            COALESCE(JSON_VALUE(value, '$.Name'), JSON_VALUE(value, '$.name'), JSON_VALUE(value, '$.stageName'), ''),
            COALESCE(JSON_VALUE(value, '$.Color'), JSON_VALUE(value, '$.color'), JSON_VALUE(value, '$.colorCode'), '#2196F3'),
            ISNULL(CAST(COALESCE(JSON_VALUE(value, '$.Order'), JSON_VALUE(value, '$.order'), JSON_VALUE(value, '$.orderIndex'), '0') AS INT), 0),
            CAST(COALESCE(JSON_VALUE(value, '$.slaHours'), JSON_VALUE(value, '$.SlaHours')) AS INT),
            CAST(COALESCE(JSON_VALUE(value, '$.autoRejectDays'), JSON_VALUE(value, '$.AutoRejectDays')) AS INT),
            CAST(ISNULL(COALESCE(JSON_VALUE(value, '$.requireQuiz'), JSON_VALUE(value, '$.RequireQuiz')), '0') AS BIT),
            COALESCE(JSON_VALUE(value, '$.quizId'), JSON_VALUE(value, '$.QuizId')),
            CAST(ISNULL(COALESCE(JSON_VALUE(value, '$.requireInterview'), JSON_VALUE(value, '$.RequireInterview')), '0') AS BIT),
            COALESCE(JSON_VALUE(value, '$.interviewType'), JSON_VALUE(value, '$.InterviewType')),
            CAST(ISNULL(COALESCE(JSON_VALUE(value, '$.requireApproval'), JSON_VALUE(value, '$.RequireApproval')), '0') AS BIT),
            COALESCE(JSON_VALUE(value, '$.approver'), JSON_VALUE(value, '$.Approver')),
            CAST(ISNULL(COALESCE(JSON_VALUE(value, '$.autoEmail'), JSON_VALUE(value, '$.AutoEmail')), '0') AS BIT),
            COALESCE(JSON_VALUE(value, '$.emailTemplate'), JSON_VALUE(value, '$.EmailTemplate'))
        FROM OPENJSON(@JsonData, '$.stages')
        UNION ALL
        SELECT 
            ISNULL(CAST(COALESCE(JSON_VALUE(value, '$.StageId'), JSON_VALUE(value, '$.stageId'), JSON_VALUE(value, '$.id'), '0') AS BIGINT), 0),
            COALESCE(JSON_VALUE(value, '$.Name'), JSON_VALUE(value, '$.name'), JSON_VALUE(value, '$.stageName'), ''),
            COALESCE(JSON_VALUE(value, '$.Color'), JSON_VALUE(value, '$.color'), JSON_VALUE(value, '$.colorCode'), '#2196F3'),
            ISNULL(CAST(COALESCE(JSON_VALUE(value, '$.Order'), JSON_VALUE(value, '$.order'), JSON_VALUE(value, '$.orderIndex'), '0') AS INT), 0),
            CAST(COALESCE(JSON_VALUE(value, '$.slaHours'), JSON_VALUE(value, '$.SlaHours')) AS INT),
            CAST(COALESCE(JSON_VALUE(value, '$.autoRejectDays'), JSON_VALUE(value, '$.AutoRejectDays')) AS INT),
            CAST(ISNULL(COALESCE(JSON_VALUE(value, '$.requireQuiz'), JSON_VALUE(value, '$.RequireQuiz')), '0') AS BIT),
            COALESCE(JSON_VALUE(value, '$.quizId'), JSON_VALUE(value, '$.QuizId')),
            CAST(ISNULL(COALESCE(JSON_VALUE(value, '$.requireInterview'), JSON_VALUE(value, '$.RequireInterview')), '0') AS BIT),
            COALESCE(JSON_VALUE(value, '$.interviewType'), JSON_VALUE(value, '$.InterviewType')),
            CAST(ISNULL(COALESCE(JSON_VALUE(value, '$.requireApproval'), JSON_VALUE(value, '$.RequireApproval')), '0') AS BIT),
            COALESCE(JSON_VALUE(value, '$.approver'), JSON_VALUE(value, '$.Approver')),
            CAST(ISNULL(COALESCE(JSON_VALUE(value, '$.autoEmail'), JSON_VALUE(value, '$.AutoEmail')), '0') AS BIT),
            COALESCE(JSON_VALUE(value, '$.emailTemplate'), JSON_VALUE(value, '$.EmailTemplate'))
        FROM OPENJSON(@JsonData, '$.Stages')
        WHERE NOT EXISTS (SELECT 1 FROM OPENJSON(@JsonData, '$.stages'));

        DELETE FROM @InputStages WHERE SName = '';
        WITH CTE AS (SELECT ROW_NUMBER() OVER(PARTITION BY SName ORDER BY JsonId DESC) as RowNum FROM @InputStages)
        DELETE FROM CTE WHERE RowNum > 1;

        DECLARE @tName NVARCHAR(255), @tColor NVARCHAR(50), @tId BIGINT;
        DECLARE stage_cursor CURSOR FOR SELECT SName, SColor FROM @InputStages;
        OPEN stage_cursor; FETCH NEXT FROM stage_cursor INTO @tName, @tColor;
        WHILE @@FETCH_STATUS = 0
        BEGIN
            SET @tId = (SELECT TOP 1 StageId FROM Tracket_Master_stage WHERE StageName = @tName AND ISNULL(IsDeleted,0) = 0);
            IF @tId IS NULL
            BEGIN
                INSERT INTO Tracket_Master_stage (StageName, ColorCode, CreatedBy, CreatedDate, IsDeleted)
                VALUES (@tName, @tColor, @UserBy, GETDATE(), 0);
                SET @tId = SCOPE_IDENTITY();
            END
            UPDATE @InputStages SET TargetStageId = @tId WHERE SName = @tName;
            FETCH NEXT FROM stage_cursor INTO @tName, @tColor;
        END
        CLOSE stage_cursor; DEALLOCATE stage_cursor;

        UPDATE Tracket_Mapping_PipelineStage SET IsDeleted = 1 WHERE PipelineId = @PipelineId;

        INSERT INTO Tracket_Mapping_PipelineStage (PipelineId, StageId, DisplayOrder, IsDeleted, CreatedBy, CreatedDate, SlaHours, AutoRejectDays, RequireQuiz, QuizId, RequireInterview, InterviewType, RequireApproval, Approver, AutoEmail, EmailTemplate)
        SELECT @PipelineId, TargetStageId, SOrder, 0, @UserBy, GETDATE(), SlaHours, AutoRejectDays, RequireQuiz, QuizId, RequireInterview, InterviewType, RequireApproval, Approver, AutoEmail, EmailTemplate
        FROM @InputStages WHERE TargetStageId IS NOT NULL AND TargetStageId > 0;

        SELECT 200 AS ResultStatus, 'Success' AS ResultMessage;
        SELECT * FROM Tracket_Master_Pipeline WHERE PipelineId = @PipelineId;
        SELECT s.StageId AS id, s.StageId AS stageId, s.StageName AS name, s.StageName AS stageName, s.ColorCode AS color, s.ColorCode AS colorCode, m.DisplayOrder AS [order], m.DisplayOrder AS orderIndex, m.SlaHours, m.AutoRejectDays, m.RequireQuiz, m.QuizId, m.RequireInterview, m.InterviewType, m.RequireApproval, m.Approver, m.AutoEmail, m.EmailTemplate,
               (SELECT COUNT(*) FROM Tracket_Master_CandidateStage cs WHERE cs.StageId = s.StageId AND ISNULL(cs.IsDeleted,0)=0) AS candidateCount
        FROM Tracket_Mapping_PipelineStage m JOIN Tracket_Master_stage s ON m.StageId = s.StageId
        WHERE m.PipelineId = @PipelineId AND ISNULL(m.IsDeleted, 0) = 0 ORDER BY m.DisplayOrder;
    END TRY
    BEGIN CATCH SELECT 500 AS ResultStatus, ERROR_MESSAGE() AS ResultMessage; END CATCH
END
GO

-- 3. USP_GetAllPipelines: Includes candidate counts and robust aliasing
IF EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[USP_GetAllPipelines]') AND type in (N'P', N'PC'))
DROP PROCEDURE [dbo].[USP_GetAllPipelines]
GO

CREATE PROCEDURE [dbo].[USP_GetAllPipelines]
AS
BEGIN
    SET NOCOUNT ON;
    SELECT 200 AS ResultStatus, 'Pipelines fetched successfully' AS ResultMessage;
    
    SELECT *, 
           (SELECT COUNT(*) FROM Tracket_Master_job j WHERE j.JobPipelineId = p.PipelineId AND ISNULL(j.IsDeleted, 0) = 0) AS JobsCount
    FROM Tracket_Master_Pipeline p WHERE ISNULL(IsDeleted, 0) = 0 ORDER BY CreatedDate DESC;

    SELECT m.PipelineId, s.StageId AS id, s.StageId AS stageId, s.StageName AS name, s.StageName AS stageName, s.ColorCode AS color, s.ColorCode AS colorCode, m.DisplayOrder AS [order], m.DisplayOrder AS orderIndex, m.SlaHours, m.AutoRejectDays, m.RequireQuiz, m.QuizId, m.RequireInterview, m.InterviewType, m.RequireApproval, m.Approver, m.AutoEmail, m.EmailTemplate,
           (SELECT COUNT(*) FROM Tracket_Master_CandidateStage cs WHERE cs.StageId = s.StageId AND ISNULL(cs.IsDeleted,0)=0) AS candidateCount
    FROM Tracket_Mapping_PipelineStage m JOIN Tracket_Master_stage s ON m.StageId = s.StageId
    WHERE ISNULL(m.IsDeleted, 0) = 0 ORDER BY m.PipelineId, m.DisplayOrder;
END
GO

-- 4. USP_GetPipelineById: Fully aliased for all frontend versions
IF EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[USP_GetPipelineById]') AND type in (N'P', N'PC'))
DROP PROCEDURE [dbo].[USP_GetPipelineById]
GO

CREATE PROCEDURE [dbo].[USP_GetPipelineById]
    @Id BIGINT
AS
BEGIN
    SET NOCOUNT ON;
    SELECT 200 AS ResultStatus, 'Pipeline details fetched' AS ResultMessage;
    
    SELECT * FROM Tracket_Master_Pipeline WHERE PipelineId = @Id;

    SELECT s.StageId AS id, s.StageId AS stageId, s.StageName AS name, s.StageName AS stageName, s.ColorCode AS color, s.ColorCode AS colorCode, m.DisplayOrder AS [order], m.DisplayOrder AS orderIndex, m.SlaHours, m.AutoRejectDays, m.RequireQuiz, m.QuizId, m.RequireInterview, m.InterviewType, m.RequireApproval, m.Approver, m.AutoEmail, m.EmailTemplate,
           (SELECT COUNT(*) FROM Tracket_Master_CandidateStage cs WHERE cs.StageId = s.StageId AND ISNULL(cs.IsDeleted,0)=0) AS candidateCount
    FROM Tracket_Mapping_PipelineStage m JOIN Tracket_Master_stage s ON m.StageId = s.StageId
    WHERE m.PipelineId = @Id AND ISNULL(m.IsDeleted, 0) = 0 ORDER BY m.DisplayOrder;
END
GO

-- 5. USP_GetPipelineTemplates
IF EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[USP_GetPipelineTemplates]') AND type in (N'P', N'PC'))
DROP PROCEDURE [dbo].[USP_GetPipelineTemplates]
GO

CREATE PROCEDURE [dbo].[USP_GetPipelineTemplates]
AS
BEGIN
    SET NOCOUNT ON;
    SELECT 200 AS ResultStatus, 'Pipeline templates fetched successfully' AS ResultMessage;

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
                    s.ColorCode AS colorCode,
                    m.DisplayOrder AS orderIndex,
                    m.SlaHours, m.AutoRejectDays, m.RequireQuiz, m.QuizId, m.RequireInterview, m.InterviewType, m.RequireApproval, m.Approver, m.AutoEmail, m.EmailTemplate,
                    (SELECT COUNT(*) FROM Tracket_Master_CandidateStage cs WHERE cs.StageId = s.StageId AND ISNULL(cs.IsDeleted,0)=0) AS candidateCount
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
