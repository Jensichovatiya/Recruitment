
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

-- ============================================================================
-- 1. Get Pipeline Templates (Final)
-- ============================================================================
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

    -- Table 1: Data (Nested JSON)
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

-- ============================================================================
-- 2. Add/Edit Pipeline (Final)
-- ============================================================================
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
                @UserBy NVARCHAR(100), @Source NVARCHAR(100);

        SELECT 
            @PipelineId = pipelineId,
            @Name = name,
            @Description = ISNULL(description, ''),
            @IsDefault = ISNULL(isDefaultPipeline, 0),
            @UserBy = ISNULL(userActionBy, 'System'),
            @Source = ISNULL(sourceFrom, 'Web_Portal')
        FROM OPENJSON(@JsonData)
        WITH (
            pipelineId BIGINT,
            name NVARCHAR(255),
            description NVARCHAR(MAX),
            isDefaultPipeline BIT,
            userActionBy NVARCHAR(100),
            sourceFrom NVARCHAR(100)
        );

        IF @PipelineId = 0
        BEGIN
            INSERT INTO Tracket_Master_Pipeline (Name, Description, IsDefaultPipeline, CreatedBy, CreatedDate, CreatedFrom, IsDeleted)
            VALUES (@Name, @Description, @IsDefault, @UserBy, GETDATE(), @Source, 0);
            SET @PipelineId = SCOPE_IDENTITY();
        END
        ELSE
        BEGIN
            UPDATE Tracket_Master_Pipeline
            SET Name = @Name,
                Description = @Description,
                IsDefaultPipeline = @IsDefault,
                UpdatedBy = @UserBy,
                UpdatedDate = GETDATE(),
                UpdatedFrom = @Source,
                IsDeleted = 0
            WHERE PipelineId = @PipelineId;
        END

        -- Handle Stages
        DECLARE @StageTable TABLE (JsonId BIGINT, ActualId BIGINT, StageName NVARCHAR(255), Color NVARCHAR(50), OrderIdx INT);

        INSERT INTO @StageTable (JsonId, StageName, Color, OrderIdx)
        SELECT 
            ISNULL(stageId, id), 
            ISNULL(stageName, name), 
            ISNULL(colorCode, color), 
            ISNULL([order], orderIndex)
        FROM OPENJSON(@JsonData, '$.stages')
        WITH (
            stageId BIGINT,
            id BIGINT,
            stageName NVARCHAR(255),
            name NVARCHAR(255),
            colorCode NVARCHAR(50),
            color NVARCHAR(50),
            [order] INT,
            orderIndex INT
        );

        -- Create New Stages if needed
        DECLARE @TName NVARCHAR(255), @TColor NVARCHAR(50), @NId BIGINT;
        DECLARE cur CURSOR FOR SELECT StageName, Color FROM @StageTable WHERE JsonId = 0 OR JsonId IS NULL;
        OPEN cur; FETCH NEXT FROM cur INTO @TName, @TColor;
        WHILE @@FETCH_STATUS = 0
        BEGIN
            SET @NId = (SELECT TOP 1 StageId FROM Tracket_Master_stage WHERE StageName = @TName AND ISNULL(IsDeleted, 0) = 0);
            IF @NId IS NULL
            BEGIN
                INSERT INTO Tracket_Master_stage (StageName, ColorCode, CreatedBy, CreatedDate, CreatedFrom, IsDeleted)
                VALUES (@TName, ISNULL(@TColor, '#2196F3'), @UserBy, GETDATE(), @Source, 0);
                SET @NId = SCOPE_IDENTITY();
            END
            UPDATE @StageTable SET ActualId = @NId WHERE (JsonId = 0 OR JsonId IS NULL) AND StageName = @TName;
            FETCH NEXT FROM cur INTO @TName, @TColor;
        END
        CLOSE cur; DEALLOCATE cur;

        UPDATE @StageTable SET ActualId = JsonId WHERE JsonId > 0;

        -- Update Mappings
        UPDATE Tracket_Mapping_PipelineStage SET IsDeleted = 1 WHERE PipelineId = @PipelineId;
        INSERT INTO Tracket_Mapping_PipelineStage (PipelineId, StageId, DisplayOrder, IsDeleted, CreatedBy, CreatedDate)
        SELECT @PipelineId, ActualId, OrderIdx, 0, @UserBy, GETDATE() FROM @StageTable WHERE ActualId > 0;

        SELECT 200 AS ResultStatus, 'Success' AS ResultMessage;
        SELECT * FROM Tracket_Master_Pipeline WHERE PipelineId = @PipelineId;

    END TRY
    BEGIN CATCH
        SELECT 500 AS ResultStatus, ERROR_MESSAGE() AS ResultMessage;
    END CATCH
END
GO
