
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
    
    BEGIN TRY
        DECLARE @PipelineId BIGINT, @Name NVARCHAR(255), @IsDefault BIT, @UserBy NVARCHAR(100), @Description NVARCHAR(MAX);

        -- 1. Parse Header (Handle both lowercase and PascalCase)
        SELECT 
            @PipelineId = ISNULL(CAST(COALESCE(JSON_VALUE(@JsonData, '$.pipelineId'), JSON_VALUE(@JsonData, '$.PipelineId'), '0') AS BIGINT), 0),
            @Name = COALESCE(JSON_VALUE(@JsonData, '$.name'), JSON_VALUE(@JsonData, '$.Name'), JSON_VALUE(@JsonData, '$.pipelineName'), ''),
            @Description = COALESCE(JSON_VALUE(@JsonData, '$.description'), JSON_VALUE(@JsonData, '$.Description'), ''),
            @IsDefault = ISNULL(CAST(COALESCE(JSON_VALUE(@JsonData, '$.isDefaultPipeline'), JSON_VALUE(@JsonData, '$.IsDefaultPipeline'), '0') AS BIT), 0),
            @UserBy = ISNULL(COALESCE(JSON_VALUE(@JsonData, '$.userActionBy'), JSON_VALUE(@JsonData, '$.UserActionBy')), 'System');

        -- 2. Upsert Pipeline
        IF @PipelineId = 0
        BEGIN
            INSERT INTO Tracket_Master_Pipeline (Name, Description, IsDefaultPipeline, CreatedBy, CreatedDate, IsDeleted)
            VALUES (@Name, @Description, @IsDefault, @UserBy, GETDATE(), 0);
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
                IsDeleted = 0 
            WHERE PipelineId = @PipelineId;
        END

        -- 3. Parse Stages (Robust Parsing using JSON_VALUE to avoid case-sensitivity issues in WITH clause)
        DECLARE @InputStages TABLE (
            JsonId BIGINT,
            SName NVARCHAR(255),
            SColor NVARCHAR(50),
            SOrder INT,
            TargetStageId BIGINT
        );

        -- Try 'stages' key
        INSERT INTO @InputStages (JsonId, SName, SColor, SOrder)
        SELECT 
            ISNULL(CAST(COALESCE(JSON_VALUE(value, '$.StageId'), JSON_VALUE(value, '$.stageId'), JSON_VALUE(value, '$.id'), '0') AS BIGINT), 0),
            COALESCE(JSON_VALUE(value, '$.Name'), JSON_VALUE(value, '$.name'), JSON_VALUE(value, '$.stageName'), ''),
            COALESCE(JSON_VALUE(value, '$.Color'), JSON_VALUE(value, '$.color'), JSON_VALUE(value, '$.colorCode'), '#2196F3'),
            ISNULL(CAST(COALESCE(JSON_VALUE(value, '$.Order'), JSON_VALUE(value, '$.order'), JSON_VALUE(value, '$.orderIndex'), '0') AS INT), 0)
        FROM OPENJSON(@JsonData, '$.stages');

        -- Try 'Stages' key if @InputStages is still empty
        IF NOT EXISTS (SELECT 1 FROM @InputStages)
        BEGIN
            INSERT INTO @InputStages (JsonId, SName, SColor, SOrder)
            SELECT 
                ISNULL(CAST(COALESCE(JSON_VALUE(value, '$.StageId'), JSON_VALUE(value, '$.stageId'), JSON_VALUE(value, '$.id'), '0') AS BIGINT), 0),
                COALESCE(JSON_VALUE(value, '$.Name'), JSON_VALUE(value, '$.name'), JSON_VALUE(value, '$.stageName'), ''),
                COALESCE(JSON_VALUE(value, '$.Color'), JSON_VALUE(value, '$.color'), JSON_VALUE(value, '$.colorCode'), '#2196F3'),
                ISNULL(CAST(COALESCE(JSON_VALUE(value, '$.Order'), JSON_VALUE(value, '$.order'), JSON_VALUE(value, '$.orderIndex'), '0') AS INT), 0)
            FROM OPENJSON(@JsonData, '$.Stages');
        END

        -- Remove duplicates/invalid entries
        DELETE FROM @InputStages WHERE SName = '';
        WITH CTE AS (
            SELECT ROW_NUMBER() OVER(PARTITION BY SName ORDER BY JsonId DESC) as RowNum FROM @InputStages
        )
        DELETE FROM CTE WHERE RowNum > 1;

        -- 4. Ensure stages exist in Master list
        DECLARE @tName NVARCHAR(255), @tColor NVARCHAR(50), @tId BIGINT;
        DECLARE stage_cursor CURSOR FOR SELECT SName, SColor FROM @InputStages;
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
            ELSE
            BEGIN
                -- Update color if it changed
                UPDATE Tracket_Master_stage SET ColorCode = @tColor WHERE StageId = @tId;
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

        -- 6. Return Result (Header + Stages)
        SELECT 200 AS ResultStatus, 'Success' AS ResultMessage;
        
        -- Table 1: Header
        SELECT * FROM Tracket_Master_Pipeline WHERE PipelineId = @PipelineId;
        
        -- Table 2: Stages
        SELECT 
            s.StageId AS id,
            s.StageId AS stageId,
            s.StageName AS name,
            s.StageName AS stageName,
            s.ColorCode AS color,
            s.ColorCode AS colorCode,
            m.DisplayOrder AS [order],
            m.DisplayOrder AS orderIndex
        FROM Tracket_Mapping_PipelineStage m
        JOIN Tracket_Master_stage s ON m.StageId = s.StageId
        WHERE m.PipelineId = @PipelineId AND ISNULL(m.IsDeleted, 0) = 0
        ORDER BY m.DisplayOrder;

    END TRY
    BEGIN CATCH
        SELECT 500 AS ResultStatus, ERROR_MESSAGE() AS ResultMessage;
    END CATCH
END
GO
