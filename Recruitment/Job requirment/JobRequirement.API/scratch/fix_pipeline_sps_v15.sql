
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

        -- 1. Extract Header
        SELECT 
            @PipelineId = ISNULL(CAST(JSON_VALUE(@JsonData, '$.pipelineId') AS BIGINT), 0),
            @Name = COALESCE(JSON_VALUE(@JsonData, '$.name'), JSON_VALUE(@JsonData, '$.Name')),
            @IsDefault = ISNULL(CAST(JSON_VALUE(@JsonData, '$.isDefaultPipeline') AS BIT), 0),
            @UserBy = ISNULL(JSON_VALUE(@JsonData, '$.userActionBy'), 'System');

        -- 2. Upsert Header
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

        -- 3. Extract Stages from JSON
        DECLARE @StageTable TABLE (
            JsonId BIGINT,
            SName NVARCHAR(255),
            SColor NVARCHAR(50),
            SOrder INT,
            ActualId BIGINT
        );

        INSERT INTO @StageTable (JsonId, SName, SColor, SOrder)
        SELECT 
            COALESCE(CAST(JSON_VALUE(value, '$.StageId') AS BIGINT), CAST(JSON_VALUE(value, '$.stageId') AS BIGINT), 0),
            COALESCE(JSON_VALUE(value, '$.Name'), JSON_VALUE(value, '$.name'), JSON_VALUE(value, '$.stageName')),
            COALESCE(JSON_VALUE(value, '$.Color'), JSON_VALUE(value, '$.color'), JSON_VALUE(value, '$.colorCode'), '#2196F3'),
            COALESCE(CAST(JSON_VALUE(value, '$.Order') AS INT), CAST(JSON_VALUE(value, '$.order') AS INT), 0)
        FROM OPENJSON(@JsonData, '$.stages');

        -- 4. Process Stages (Match existing or Create new)
        DECLARE @i INT = 1, @max INT = (SELECT COUNT(*) FROM @StageTable);
        DECLARE @currId BIGINT, @currName NVARCHAR(255), @currColor NVARCHAR(50), @foundId BIGINT;

        WHILE @i <= (SELECT MAX(Idx) FROM (SELECT ROW_NUMBER() OVER(ORDER BY (SELECT NULL)) as Idx FROM @StageTable) t)
        BEGIN
            -- Using a simpler loop approach
            SELECT TOP 1 @currId = JsonId, @currName = SName, @currColor = SColor 
            FROM (SELECT *, ROW_NUMBER() OVER(ORDER BY (SELECT NULL)) as RowNum FROM @StageTable) t
            WHERE RowNum = @i;

            IF @currName IS NOT NULL AND LTRIM(RTRIM(@currName)) <> ''
            BEGIN
                IF @currId > 0
                BEGIN
                    SET @foundId = @currId;
                END
                ELSE
                BEGIN
                    SET @foundId = (SELECT TOP 1 StageId FROM Tracket_Master_stage WHERE StageName = @currName AND ISNULL(IsDeleted, 0) = 0);
                    
                    IF @foundId IS NULL
                    BEGIN
                        INSERT INTO Tracket_Master_stage (StageName, ColorCode, CreatedBy, CreatedDate, IsDeleted)
                        VALUES (@currName, @currColor, @UserBy, GETDATE(), 0);
                        SET @foundId = SCOPE_IDENTITY();
                    END
                END
                
                -- Update ActualId in temp table for this row
                UPDATE t SET ActualId = @foundId 
                FROM (SELECT *, ROW_NUMBER() OVER(ORDER BY (SELECT NULL)) as RowNum FROM @StageTable) t
                WHERE RowNum = @i;
            END

            SET @i = @i + 1;
        END

        -- 5. Sync Mappings
        UPDATE Tracket_Mapping_PipelineStage SET IsDeleted = 1 WHERE PipelineId = @PipelineId;

        INSERT INTO Tracket_Mapping_PipelineStage (PipelineId, StageId, DisplayOrder, IsDeleted, CreatedBy, CreatedDate)
        SELECT @PipelineId, ActualId, SOrder, 0, @UserBy, GETDATE()
        FROM @StageTable
        WHERE ActualId IS NOT NULL AND ActualId > 0;

        -- 6. Fallback (ONLY if NO stages provided at all in JSON)
        IF NOT EXISTS (SELECT 1 FROM @StageTable WHERE SName IS NOT NULL AND SName <> '')
        BEGIN
            INSERT INTO Tracket_Mapping_PipelineStage (PipelineId, StageId, DisplayOrder, IsDeleted, CreatedBy, CreatedDate)
            VALUES 
            (@PipelineId, 1, 1, 0, @UserBy, GETDATE()),
            (@PipelineId, 2, 2, 0, @UserBy, GETDATE()),
            (@PipelineId, 3, 3, 0, @UserBy, GETDATE());
        END

        SELECT 200 AS ResultStatus, 'Pipeline saved successfully' AS ResultMessage;
        SELECT * FROM Tracket_Master_Pipeline WHERE PipelineId = @PipelineId;

    END TRY
    BEGIN CATCH
        SELECT 500 AS ResultStatus, ERROR_MESSAGE() AS ResultMessage;
    END CATCH
END
GO
