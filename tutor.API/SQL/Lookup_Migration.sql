-- =============================================
-- Lookup Master Migration
-- =============================================

-- 1. Create Table
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[Tracket_Master_GeneralMaster]') AND type in (N'U'))
BEGIN
    CREATE TABLE Tracket_Master_GeneralMaster (
        LookupID INT IDENTITY(1,1) PRIMARY KEY,
        Guid UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID(),
        LookupType NVARCHAR(50) NOT NULL, -- 'Category', 'Level', 'Language'
        LookupValue NVARCHAR(100) NOT NULL,
        LookupText NVARCHAR(100) NOT NULL,
        IsActive BIT NOT NULL DEFAULT 1,
        IsDeleted BIT NOT NULL DEFAULT 0,
        CreatedBy NVARCHAR(4000),
        CreatedDate DATETIME NOT NULL DEFAULT GETDATE(),
        UpdatedBy NVARCHAR(4000),
        UpdatedDate DATETIME NULL,
        SourceFrom NVARCHAR(4000)
    );

    -- Insert Seed Data
    INSERT INTO Tracket_Master_GeneralMaster (LookupType, LookupValue, LookupText, CreatedBy, SourceFrom)
    VALUES 
    ('Category', 'webdev', 'Web Development', 'System', 'Seed'),
    ('Category', 'programming', 'Programming', 'System', 'Seed'),
    ('Category', 'data', 'Data Science', 'System', 'Seed'),
    ('Category', 'design', 'Design', 'System', 'Seed'),
    ('Category', 'cloud', 'Cloud', 'System', 'Seed'),

    ('Level', 'Beginner', 'Beginner', 'System', 'Seed'),
    ('Level', 'Intermediate', 'Intermediate', 'System', 'Seed'),
    ('Level', 'Advanced', 'Advanced', 'System', 'Seed'),

    ('Language', 'English', 'English', 'System', 'Seed'),
    ('Language', 'Hindi', 'Hindi', 'System', 'Seed'),
    ('Language', 'Spanish', 'Spanish', 'System', 'Seed');
END
GO

-- 2. Stored Procedure
CREATE OR ALTER PROCEDURE USP_Lookup_GetAll
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        SELECT 200 AS ResultStatus, 'Success' AS ResultMessage;
        
        SELECT LookupType, LookupValue, LookupText FROM Tracket_Master_GeneralMaster
        WHERE IsActive = 1 AND IsDeleted = 0;
    END TRY
    BEGIN CATCH
        SELECT 500 AS ResultStatus, ERROR_MESSAGE() AS ResultMessage;
    END CATCH
END
GO
