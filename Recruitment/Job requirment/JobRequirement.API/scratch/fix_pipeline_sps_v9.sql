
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

        -- Map all possible variants explicitly
        INSERT INTO @StageTable (JsonId, StageName, Color, OrderIdx)
        SELECT 
            COALESCE(stageId, id, 0), 
            COALESCE(stageName, name), 
            COALESCE(colorCode, color, '#2196F3'), 
            COALESCE([order], orderIndex, 0)
        FROM OPENJSON(@JsonData, '$.stages')
        WITH (
            stageId BIGINT '$.stageId',
            id BIGINT '$.id',
            stageName NVARCHAR(255) '$.stageName',
            name NVARCHAR(255) '$.name',
            colorCode NVARCHAR(50) '$.colorCode',
            color NVARCHAR(50) '$.color',
            [order] INT '$.order',
            orderIndex INT '$.orderIndex'
        );

        -- Create New Stages if needed
        DECLARE @TName NVARCHAR(255), @TColor NVARCHAR(50), @NId BIGINT;
        DECLARE cur CURSOR FOR SELECT StageName, Color FROM @StageTable WHERE (JsonId = 0 OR JsonId IS NULL);
        OPEN cur; FETCH NEXT FROM cur INTO @TName, @TColor;
        WHILE @@FETCH_STATUS = 0
        BEGIN
            -- Double check name is not null
            IF @TName IS NOT NULL AND @TName <> ''
            BEGIN
                SET @NId = (SELECT TOP 1 StageId FROM Tracket_Master_stage WHERE StageName = @TName AND ISNULL(IsDeleted, 0) = 0);
                IF @NId IS NULL
                BEGIN
                    INSERT INTO Tracket_Master_stage (StageName, ColorCode, CreatedBy, CreatedDate, CreatedFrom, IsDeleted)
                    VALUES (@TName, ISNULL(@TColor, '#2196F3'), @UserBy, GETDATE(), @Source, 0);
                    SET @NId = SCOPE_IDENTITY();
                END
                UPDATE @StageTable SET ActualId = @NId WHERE (JsonId = 0 OR JsonId IS NULL) AND StageName = @TName;
            END
            FETCH NEXT FROM cur INTO @TName, @TColor;
        END
        CLOSE cur; DEALLOCATE cur;

        UPDATE @StageTable SET ActualId = JsonId WHERE JsonId > 0;

        -- Update Mappings
        UPDATE Tracket_Mapping_PipelineStage SET IsDeleted = 1 WHERE PipelineId = @PipelineId;
        INSERT INTO Tracket_Mapping_PipelineStage (PipelineId, StageId, DisplayOrder, IsDeleted, CreatedBy, CreatedDate)
        SELECT @PipelineId, ActualId, OrderIdx, 0, @UserBy, GETDATE() 
        FROM @StageTable 
        WHERE ActualId > 0 AND ActualId IS NOT NULL;

        SELECT 200 AS ResultStatus, 'Success' AS ResultMessage;
        SELECT * FROM Tracket_Master_Pipeline WHERE PipelineId = @PipelineId;

    END TRY
    BEGIN CATCH
        SELECT 500 AS ResultStatus, ERROR_MESSAGE() AS ResultMessage;
    END CATCH
END
GO
