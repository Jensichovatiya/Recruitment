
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
                @UserBy NVARCHAR(100), @Source NVARCHAR(100);

        -- 1. Extract Pipeline Header
        SELECT 
            @PipelineId = ISNULL(pipelineId, 0),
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

        -- 2. Upsert Pipeline Header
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

        -- 3. Extract Stages from JSON into a temp table
        DECLARE @StageTable TABLE (
            Idx INT IDENTITY(1,1),
            JsonStageId BIGINT,
            ActualStageId BIGINT,
            SName NVARCHAR(255),
            SColor NVARCHAR(50),
            SOrder INT
        );

        -- EXHAUSTIVE PARSING of all possible property name variants
        INSERT INTO @StageTable (JsonStageId, SName, SColor, SOrder)
        SELECT 
            COALESCE(
                JSON_VALUE(value, '$.StageId'), 
                JSON_VALUE(value, '$.stageId'), 
                JSON_VALUE(value, '$.id'), 
                '0'
            ),
            COALESCE(
                JSON_VALUE(value, '$.Name'), 
                JSON_VALUE(value, '$.name'), 
                JSON_VALUE(value, '$.stageName'), 
                JSON_VALUE(value, '$.StageName')
            ),
            COALESCE(
                JSON_VALUE(value, '$.Color'), 
                JSON_VALUE(value, '$.color'), 
                JSON_VALUE(value, '$.colorCode'), 
                JSON_VALUE(value, '$.ColorCode'), 
                '#2196F3'
            ),
            COALESCE(
                JSON_VALUE(value, '$.Order'), 
                JSON_VALUE(value, '$.order'), 
                JSON_VALUE(value, '$.orderIndex'), 
                JSON_VALUE(value, '$.OrderIndex'), 
                '0'
            )
        FROM OPENJSON(@JsonData, '$.stages');

        -- 4. Process Each Stage
        DECLARE @i INT = 1, @max INT = (SELECT MAX(Idx) FROM @StageTable);
        DECLARE @currJsonId BIGINT, @currName NVARCHAR(255), @currColor NVARCHAR(50), @foundId BIGINT;

        WHILE @i <= @max
        BEGIN
            SELECT @currJsonId = JsonStageId, @currName = SName, @currColor = SColor 
            FROM @StageTable WHERE Idx = @i;

            IF @currName IS NOT NULL AND LTRIM(RTRIM(@currName)) <> ''
            BEGIN
                IF @currJsonId = 0 OR @currJsonId IS NULL
                BEGIN
                    SET @foundId = (SELECT TOP 1 StageId FROM Tracket_Master_stage WHERE StageName = @currName AND ISNULL(IsDeleted, 0) = 0);
                    
                    IF @foundId IS NULL
                    BEGIN
                        INSERT INTO Tracket_Master_stage (StageName, ColorCode, CreatedBy, CreatedDate, CreatedFrom, IsDeleted)
                        VALUES (@currName, ISNULL(@currColor, '#2196F3'), @UserBy, GETDATE(), @Source, 0);
                        SET @foundId = SCOPE_IDENTITY();
                    END
                    UPDATE @StageTable SET ActualStageId = @foundId WHERE Idx = @i;
                END
                ELSE
                BEGIN
                    UPDATE @StageTable SET ActualStageId = @currJsonId WHERE Idx = @i;
                END
            END

            SET @i = @i + 1;
        END

        -- 5. Sync Mappings
        UPDATE Tracket_Mapping_PipelineStage SET IsDeleted = 1 WHERE PipelineId = @PipelineId;

        INSERT INTO Tracket_Mapping_PipelineStage (PipelineId, StageId, DisplayOrder, IsDeleted, CreatedBy, CreatedDate)
        SELECT @PipelineId, ActualStageId, SOrder, 0, @UserBy, GETDATE()
        FROM @StageTable
        WHERE ActualStageId IS NOT NULL AND ActualStageId > 0;

        SELECT 200 AS ResultStatus, 'Pipeline saved successfully' AS ResultMessage;
        SELECT * FROM Tracket_Master_Pipeline WHERE PipelineId = @PipelineId;

    END TRY
    BEGIN CATCH
        SELECT 500 AS ResultStatus, ERROR_MESSAGE() AS ResultMessage;
    END CATCH
END
GO
