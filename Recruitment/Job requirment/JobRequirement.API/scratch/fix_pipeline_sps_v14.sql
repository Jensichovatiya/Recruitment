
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
        DECLARE @PipelineId BIGINT, @Name NVARCHAR(255);

        -- 1. Extract Header
        SELECT 
            @PipelineId = ISNULL(CAST(JSON_VALUE(@JsonData, '$.pipelineId') AS BIGINT), 0),
            @Name = JSON_VALUE(@JsonData, '$.name');

        IF @Name IS NULL SET @Name = JSON_VALUE(@JsonData, '$.Name');

        -- 2. Upsert Header
        IF @PipelineId = 0
        BEGIN
            INSERT INTO Tracket_Master_Pipeline (Name, IsDefaultPipeline, CreatedBy, CreatedDate, IsDeleted)
            VALUES (@Name, 0, 'System', GETDATE(), 0);
            SET @PipelineId = SCOPE_IDENTITY();
        END
        ELSE
        BEGIN
            UPDATE Tracket_Master_Pipeline SET Name = @Name, IsDeleted = 0 WHERE PipelineId = @PipelineId;
        END

        -- 3. Extract Stages
        DECLARE @StageTable TABLE (SName NVARCHAR(255), SColor NVARCHAR(50), SOrder INT);

        INSERT INTO @StageTable (SName, SColor, SOrder)
        SELECT 
            COALESCE(JSON_VALUE(value, '$.Name'), JSON_VALUE(value, '$.name'), JSON_VALUE(value, '$.stageName')),
            COALESCE(JSON_VALUE(value, '$.Color'), JSON_VALUE(value, '$.color'), JSON_VALUE(value, '$.colorCode'), '#2196F3'),
            COALESCE(JSON_VALUE(value, '$.Order'), JSON_VALUE(value, '$.order'), JSON_VALUE(value, '$.orderIndex'), 0)
        FROM OPENJSON(@JsonData, '$.stages');

        -- 4. Sync Mappings
        UPDATE Tracket_Mapping_PipelineStage SET IsDeleted = 1 WHERE PipelineId = @PipelineId;

        INSERT INTO Tracket_Mapping_PipelineStage (PipelineId, StageId, DisplayOrder, IsDeleted, CreatedBy, CreatedDate)
        SELECT @PipelineId, s.StageId, t.SOrder, 0, 'System', GETDATE()
        FROM @StageTable t
        JOIN Tracket_Master_stage s ON s.StageName = t.SName
        WHERE s.IsDeleted = 0 OR s.IsDeleted IS NULL;

        -- Fallback: If no mappings created, use default ones
        IF NOT EXISTS (SELECT 1 FROM Tracket_Mapping_PipelineStage WHERE PipelineId = @PipelineId AND IsDeleted = 0)
        BEGIN
            INSERT INTO Tracket_Mapping_PipelineStage (PipelineId, StageId, DisplayOrder, IsDeleted, CreatedBy, CreatedDate)
            VALUES 
            (@PipelineId, 1, 1, 0, 'System', GETDATE()),
            (@PipelineId, 2, 2, 0, 'System', GETDATE()),
            (@PipelineId, 3, 3, 0, 'System', GETDATE());
        END

        SELECT 200 AS ResultStatus, 'Success' AS ResultMessage;
        SELECT * FROM Tracket_Master_Pipeline WHERE PipelineId = @PipelineId;

    END TRY
    BEGIN CATCH
        SELECT 500 AS ResultStatus, ERROR_MESSAGE() AS ResultMessage;
    END CATCH
END
GO
