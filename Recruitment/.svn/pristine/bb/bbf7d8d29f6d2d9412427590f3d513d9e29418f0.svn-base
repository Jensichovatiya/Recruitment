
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
        DECLARE @PipelineId BIGINT, @Name NVARCHAR(255), @IsDefault BIT, @UserBy NVARCHAR(100);

        -- 1. Parse Header (Handle both lowercase and PascalCase)
        SELECT 
            @PipelineId = ISNULL(CAST(COALESCE(JSON_VALUE(@JsonData, '$.pipelineId'), JSON_VALUE(@JsonData, '$.PipelineId'), '0') AS BIGINT), 0),
            @Name = COALESCE(JSON_VALUE(@JsonData, '$.name'), JSON_VALUE(@JsonData, '$.Name'), JSON_VALUE(@JsonData, '$.pipelineName'), ''),
            @IsDefault = ISNULL(CAST(COALESCE(JSON_VALUE(@JsonData, '$.isDefaultPipeline'), JSON_VALUE(@JsonData, '$.IsDefaultPipeline'), '0') AS BIT), 0),
            @UserBy = ISNULL(COALESCE(JSON_VALUE(@JsonData, '$.userActionBy'), JSON_VALUE(@JsonData, '$.UserActionBy')), 'System');

        -- 2. Upsert Pipeline
        IF @PipelineId = 0
        BEGIN
            INSERT INTO Tracket_Master_Pipeline (Name, IsDefaultPipeline, CreatedBy, CreatedDate, IsDeleted)
            VALUES (@Name, @IsDefault, @UserBy, GETDATE(), 0);
            SET @PipelineId = SCOPE_IDENTITY();
        END
        ELSE
        BEGIN
            UPDATE Tracket_Master_Pipeline 
            SET Name = @Name, IsDefaultPipeline = @IsDefault, UpdatedBy = @UserBy, UpdatedDate = GETDATE(), IsDeleted = 0 
            WHERE PipelineId = @PipelineId;
        END

        -- 3. Parse and Save Stages (The heart of the fix)
        DECLARE @InputStages TABLE (
            JsonId BIGINT,
            SName NVARCHAR(255),
            SColor NVARCHAR(50),
            SOrder INT,
            TargetStageId BIGINT
        );

        -- We look for 'stages' or 'Stages'
        INSERT INTO @InputStages (JsonId, SName, SColor, SOrder)
        SELECT 
            COALESCE(StageId, stageId, 0),
            COALESCE(Name, name, stageName, ''),
            COALESCE(Color, color, colorCode, '#2196F3'),
            COALESCE([Order], [order], 0)
        FROM OPENJSON(@JsonData)
        CROSS APPLY OPENJSON(@JsonData, '$.stages') 
        WITH (
            StageId BIGINT, stageId BIGINT,
            Name NVARCHAR(255), name NVARCHAR(255), stageName NVARCHAR(255),
            Color NVARCHAR(50), color NVARCHAR(50), colorCode NVARCHAR(50),
            [Order] INT, [order] INT
        )
        UNION ALL
        SELECT 
            COALESCE(StageId, stageId, 0),
            COALESCE(Name, name, stageName, ''),
            COALESCE(Color, color, colorCode, '#2196F3'),
            COALESCE([Order], [order], 0)
        FROM OPENJSON(@JsonData)
        CROSS APPLY OPENJSON(@JsonData, '$.Stages') 
        WITH (
            StageId BIGINT, stageId BIGINT,
            Name NVARCHAR(255), name NVARCHAR(255), stageName NVARCHAR(255),
            Color NVARCHAR(50), color NVARCHAR(50), colorCode NVARCHAR(50),
            [Order] INT, [order] INT
        );

        -- Remove duplicates if both 'stages' and 'Stages' existed
        DELETE t FROM (SELECT ROW_NUMBER() OVER(PARTITION BY SName ORDER BY JsonId DESC) as RowNum FROM @InputStages) t WHERE RowNum > 1;

        -- 4. Ensure stages exist in Master list
        DECLARE @tName NVARCHAR(255), @tColor NVARCHAR(50), @tId BIGINT;
        DECLARE stage_cursor CURSOR FOR SELECT SName, SColor FROM @InputStages WHERE SName <> '';
        OPEN stage_cursor;
        FETCH NEXT FROM stage_cursor INTO @tName, @tColor;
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
        CLOSE stage_cursor;
        DEALLOCATE stage_cursor;

        -- 5. Sync Mappings
        UPDATE Tracket_Mapping_PipelineStage SET IsDeleted = 1 WHERE PipelineId = @PipelineId;

        INSERT INTO Tracket_Mapping_PipelineStage (PipelineId, StageId, DisplayOrder, IsDeleted, CreatedBy, CreatedDate)
        SELECT @PipelineId, TargetStageId, SOrder, 0, @UserBy, GETDATE()
        FROM @InputStages
        WHERE TargetStageId IS NOT NULL AND TargetStageId > 0;

        SELECT 200 AS ResultStatus, 'Success' AS ResultMessage;
        SELECT * FROM Tracket_Master_Pipeline WHERE PipelineId = @PipelineId;

    END TRY
    BEGIN CATCH
        SELECT 500 AS ResultStatus, ERROR_MESSAGE() AS ResultMessage;
    END CATCH
END
GO
