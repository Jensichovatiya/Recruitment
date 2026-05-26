-- Drop old table if exists
IF EXISTS (SELECT 1 FROM sys.tables WHERE name = 'Tracket_Master_JobScoreCards')
    DROP TABLE Tracket_Master_JobScoreCards;

-- Drop new tables if they exist to recreate
IF EXISTS (SELECT 1 FROM sys.tables WHERE name = 'Tracket_Master_JobScoreCardCriteria')
    DROP TABLE Tracket_Master_JobScoreCardCriteria;

IF EXISTS (SELECT 1 FROM sys.tables WHERE name = 'Tracket_Master_JobScoreCardCategories')
    DROP TABLE Tracket_Master_JobScoreCardCategories;

-- Create Categories table
CREATE TABLE Tracket_Master_JobScoreCardCategories (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    JobId INT NOT NULL,
    Name NVARCHAR(255) NOT NULL,
    Description NVARCHAR(MAX),
    Weight INT NOT NULL,
    
    -- Mandatory columns
    IsActive BIT NOT NULL DEFAULT 1,
    IsDeleted BIT NOT NULL DEFAULT 0,
    CreatedBy NVARCHAR(MAX) NOT NULL DEFAULT 'System',
    CreatedDate DATETIME NOT NULL DEFAULT GETDATE(),
    UpdatedBy NVARCHAR(MAX) NOT NULL DEFAULT 'System',
    UpdatedDate DATETIME NOT NULL DEFAULT GETDATE(),
    SourceFrom NVARCHAR(MAX) NOT NULL DEFAULT 'Web'
);

-- Create Criteria table
CREATE TABLE Tracket_Master_JobScoreCardCriteria (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    CategoryId INT NOT NULL,
    Label NVARCHAR(MAX) NOT NULL,
    
    -- Mandatory columns
    IsActive BIT NOT NULL DEFAULT 1,
    IsDeleted BIT NOT NULL DEFAULT 0,
    CreatedBy NVARCHAR(MAX) NOT NULL DEFAULT 'System',
    CreatedDate DATETIME NOT NULL DEFAULT GETDATE(),
    UpdatedBy NVARCHAR(MAX) NOT NULL DEFAULT 'System',
    UpdatedDate DATETIME NOT NULL DEFAULT GETDATE(),
    SourceFrom NVARCHAR(MAX) NOT NULL DEFAULT 'Web',
    
    CONSTRAINT FK_Criteria_Category FOREIGN KEY (CategoryId) REFERENCES Tracket_Master_JobScoreCardCategories(Id)
);
GO

-- Re-create SPs
CREATE OR ALTER PROCEDURE USP_SaveJobScoreCard
    @JobId INT,
    @ScoreCardSchema NVARCHAR(MAX) -- Still accept JSON from frontend
AS
BEGIN
    SET NOCOUNT ON;
    
    BEGIN TRY
        BEGIN TRANSACTION;
        
        -- Mark existing categories and criteria as deleted for this job
        UPDATE Tracket_Master_JobScoreCardCriteria
        SET IsDeleted = 1, UpdatedDate = GETDATE()
        WHERE CategoryId IN (SELECT Id FROM Tracket_Master_JobScoreCardCategories WHERE JobId = @JobId);
        
        UPDATE Tracket_Master_JobScoreCardCategories
        SET IsDeleted = 1, UpdatedDate = GETDATE()
        WHERE JobId = @JobId;
        
        -- Insert new categories and criteria from JSON
        DECLARE @CategoriesTable TABLE (
            JsonId INT,
            Name NVARCHAR(255),
            Description NVARCHAR(MAX),
            Weight INT
        );
        
        INSERT INTO @CategoriesTable (JsonId, Name, Description, Weight)
        SELECT 
            [key] AS JsonId,
            JSON_VALUE(value, '$.name') AS Name,
            JSON_VALUE(value, '$.description') AS Description,
            CAST(JSON_VALUE(value, '$.weight') AS INT) AS Weight
        FROM OPENJSON(@ScoreCardSchema);
        
        DECLARE @CatJsonId INT, @CatName NVARCHAR(255), @CatDesc NVARCHAR(MAX), @CatWeight INT;
        DECLARE @NewCatId INT;
        
        DECLARE cat_cursor CURSOR FOR 
        SELECT JsonId, Name, Description, Weight FROM @CategoriesTable;
        
        OPEN cat_cursor;
        FETCH NEXT FROM cat_cursor INTO @CatJsonId, @CatName, @CatDesc, @CatWeight;
        
        WHILE @@FETCH_STATUS = 0
        BEGIN
            -- Insert Category
            INSERT INTO Tracket_Master_JobScoreCardCategories (JobId, Name, Description, Weight)
            VALUES (@JobId, @CatName, @CatDesc, @CatWeight);
            
            SET @NewCatId = SCOPE_IDENTITY();
            
            -- Insert Criteria for this category
            INSERT INTO Tracket_Master_JobScoreCardCriteria (CategoryId, Label)
            SELECT 
                @NewCatId,
                JSON_VALUE(value, '$.label')
            FROM OPENJSON(@ScoreCardSchema, CONCAT('$[', @CatJsonId, '].criteria'));
            
            FETCH NEXT FROM cat_cursor INTO @CatJsonId, @CatName, @CatDesc, @CatWeight;
        END
        
        CLOSE cat_cursor;
        DEALLOCATE cat_cursor;
        
        COMMIT TRANSACTION;
        
        SELECT 200 AS ResultStatus, 'Score Card saved successfully' AS ResultMessage;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        SELECT 500 AS ResultStatus, ERROR_MESSAGE() AS ResultMessage;
    END CATCH
END
GO

CREATE OR ALTER PROCEDURE USP_GetJobScoreCard
    @JobId INT
AS
BEGIN
    SET NOCOUNT ON;
    
    -- Return JSON matching the frontend expectation
    SELECT 
        (
            SELECT 
                c.Id AS id,
                c.Name AS name,
                c.Description AS description,
                c.Weight AS weight,
                (
                    SELECT 
                        cr.Id AS id,
                        cr.Label AS label
                    FROM Tracket_Master_JobScoreCardCriteria cr
                    WHERE cr.CategoryId = c.Id AND cr.IsDeleted = 0
                    FOR JSON PATH
                ) AS criteria
            FROM Tracket_Master_JobScoreCardCategories c
            WHERE c.JobId = @JobId AND c.IsDeleted = 0
            FOR JSON PATH
        ) AS ScoreCardSchema;
END
GO
