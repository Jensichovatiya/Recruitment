-- =============================================
-- Course Module Migration
-- =============================================

-- 1. Create Table
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[Tracket_Master_Course]') AND type in (N'U'))
BEGIN
    CREATE TABLE Tracket_Master_Course (
        CourseID INT IDENTITY(1,1) PRIMARY KEY,
        Guid UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID(),
        
        -- Basic Info
        CourseTitle NVARCHAR(200) NOT NULL,
        Subtitle NVARCHAR(500),
        Description NVARCHAR(MAX),
        Category NVARCHAR(100),
        Level NVARCHAR(50),
        Language NVARCHAR(50),
        CoverImage NVARCHAR(500),
        
        -- Curriculum & Exam (Stored as JSON)
        CurriculumData NVARCHAR(MAX),
        ExamData NVARCHAR(MAX),
        
        -- Pricing
        IsPaid BIT DEFAULT 1,
        Price DECIMAL(18,2),
        Discount DECIMAL(5,2),
        
        -- Settings
        AllowQA BIT DEFAULT 1,
        EnableForum BIT DEFAULT 1,
        AllowDownloads BIT DEFAULT 1,
        DripFeed BIT DEFAULT 0,
        AutoCaptions BIT DEFAULT 0,
        
        -- Mandatory Columns
        Status NVARCHAR(50) DEFAULT 'Draft',
        IsActive BIT NOT NULL DEFAULT 1,
        IsDeleted BIT NOT NULL DEFAULT 0,
        CreatedBy NVARCHAR(4000),
        CreatedDate DATETIME NOT NULL DEFAULT GETDATE(),
        UpdatedBy NVARCHAR(4000),
        UpdatedDate DATETIME NULL,
        SourceFrom NVARCHAR(4000)
    );
END
GO

-- 2. Stored Procedures

-- USP_Course_Upsert
CREATE OR ALTER PROCEDURE USP_Course_Upsert
    @JsonData NVARCHAR(MAX)
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        DECLARE @CourseID INT;
        DECLARE @Guid UNIQUEIDENTIFIER;
        
        SELECT 
            @CourseID = CourseID,
            @Guid = Guid
        FROM OPENJSON(@JsonData)
        WITH (
            CourseID INT,
            Guid UNIQUEIDENTIFIER
        );

        IF (ISNULL(@CourseID, 0) > 0) OR (@Guid IS NOT NULL AND @Guid <> '00000000-0000-0000-0000-000000000000')
        BEGIN
            -- Update
            UPDATE Tracket_Master_Course
            SET 
                CourseTitle = j.CourseTitle,
                Subtitle = j.Subtitle,
                Description = j.Description,
                Category = j.Category,
                Level = j.Level,
                Language = j.Language,
                CoverImage = j.CoverImage,
                CurriculumData = j.CurriculumData,
                ExamData = j.ExamData,
                IsPaid = j.IsPaid,
                Price = j.Price,
                Discount = j.Discount,
                AllowQA = j.AllowQA,
                EnableForum = j.EnableForum,
                AllowDownloads = j.AllowDownloads,
                DripFeed = j.DripFeed,
                AutoCaptions = j.AutoCaptions,
                Status = ISNULL(j.Status, t.Status),
                UpdatedBy = ISNULL(j.UpdatedBy, j.CreatedBy),
                UpdatedDate = GETDATE(),
                SourceFrom = j.SourceFrom
            FROM Tracket_Master_Course t
            CROSS JOIN OPENJSON(@JsonData)
            WITH (
                CourseTitle NVARCHAR(200),
                Subtitle NVARCHAR(500),
                Description NVARCHAR(MAX),
                Category NVARCHAR(100),
                Level NVARCHAR(50),
                Language NVARCHAR(50),
                CoverImage NVARCHAR(500),
                CurriculumData NVARCHAR(MAX),
                ExamData NVARCHAR(MAX),
                IsPaid BIT,
                Price DECIMAL(18,2),
                Discount DECIMAL(5,2),
                AllowQA BIT,
                EnableForum BIT,
                AllowDownloads BIT,
                DripFeed BIT,
                AutoCaptions BIT,
                Status NVARCHAR(50),
                UpdatedBy NVARCHAR(4000),
                CreatedBy NVARCHAR(4000),
                SourceFrom NVARCHAR(4000)
            ) j
            WHERE (t.CourseID = @CourseID) OR (t.Guid = @Guid);
            
            SELECT 200 AS ResultStatus, 'Course updated successfully' AS ResultMessage, @CourseID AS CourseID;
        END
        ELSE
        BEGIN
            -- Insert
            INSERT INTO Tracket_Master_Course (
                CourseTitle, Subtitle, Description, Category, Level, Language, CoverImage,
                CurriculumData, ExamData,
                IsPaid, Price, Discount,
                AllowQA, EnableForum, AllowDownloads, DripFeed, AutoCaptions,
                Status, CreatedBy, CreatedDate, SourceFrom
            )
            SELECT 
                CourseTitle, Subtitle, Description, Category, Level, Language, CoverImage,
                CurriculumData, ExamData,
                IsPaid, Price, Discount,
                AllowQA, EnableForum, AllowDownloads, DripFeed, AutoCaptions,
                ISNULL(Status, 'Draft'), CreatedBy, GETDATE(), SourceFrom
            FROM OPENJSON(@JsonData)
            WITH (
                CourseTitle NVARCHAR(200),
                Subtitle NVARCHAR(500),
                Description NVARCHAR(MAX),
                Category NVARCHAR(100),
                Level NVARCHAR(50),
                Language NVARCHAR(50),
                CoverImage NVARCHAR(500),
                CurriculumData NVARCHAR(MAX),
                ExamData NVARCHAR(MAX),
                IsPaid BIT,
                Price DECIMAL(18,2),
                Discount DECIMAL(5,2),
                AllowQA BIT,
                EnableForum BIT,
                AllowDownloads BIT,
                DripFeed BIT,
                AutoCaptions BIT,
                Status NVARCHAR(50),
                CreatedBy NVARCHAR(4000),
                SourceFrom NVARCHAR(4000)
            );
            
            SELECT 201 AS ResultStatus, 'Course created successfully' AS ResultMessage, SCOPE_IDENTITY() AS CourseID;
        END
    END TRY
    BEGIN CATCH
        SELECT 500 AS ResultStatus, ERROR_MESSAGE() AS ResultMessage;
    END CATCH
END
GO

-- USP_Course_GetAll
CREATE OR ALTER PROCEDURE USP_Course_GetAll
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        SELECT 200 AS ResultStatus, 'Success' AS ResultMessage;
        
        SELECT * FROM Tracket_Master_Course
        WHERE IsActive = 1 AND IsDeleted = 0;
    END TRY
    BEGIN CATCH
        SELECT 500 AS ResultStatus, ERROR_MESSAGE() AS ResultMessage;
    END CATCH
END
GO

-- USP_Course_GetById
CREATE OR ALTER PROCEDURE USP_Course_GetById
    @Id NVARCHAR(100)
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        DECLARE @ActualCourseID INT;
        SELECT @ActualCourseID = CourseID FROM Tracket_Master_Course 
        WHERE (TRY_CAST(@Id AS UNIQUEIDENTIFIER) IS NOT NULL AND Guid = TRY_CAST(@Id AS UNIQUEIDENTIFIER))
           OR CAST(CourseID AS NVARCHAR(100)) = @Id;

        IF @ActualCourseID IS NULL
        BEGIN
            SELECT 404 AS ResultStatus, 'Course not found' AS ResultMessage;
            RETURN;
        END

        SELECT 200 AS ResultStatus, 'Success' AS ResultMessage;

        SELECT * FROM Tracket_Master_Course
        WHERE CourseID = @ActualCourseID;
    END TRY
    BEGIN CATCH
        SELECT 500 AS ResultStatus, ERROR_MESSAGE() AS ResultMessage;
    END CATCH
END
GO

-- USP_Course_Delete
CREATE OR ALTER PROCEDURE USP_Course_Delete
    @Id NVARCHAR(100)
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        DECLARE @ActualCourseID INT;
        SELECT @ActualCourseID = CourseID FROM Tracket_Master_Course 
        WHERE (TRY_CAST(@Id AS UNIQUEIDENTIFIER) IS NOT NULL AND Guid = TRY_CAST(@Id AS UNIQUEIDENTIFIER))
           OR CAST(CourseID AS NVARCHAR(100)) = @Id;

        IF @ActualCourseID IS NULL
        BEGIN
            SELECT 404 AS ResultStatus, 'Course not found' AS ResultMessage;
            RETURN;
        END

        UPDATE Tracket_Master_Course
        SET IsDeleted = 1, UpdatedDate = GETDATE()
        WHERE CourseID = @ActualCourseID;

        SELECT 200 AS ResultStatus, 'Course deleted successfully' AS ResultMessage;
    END TRY
    BEGIN CATCH
        SELECT 500 AS ResultStatus, ERROR_MESSAGE() AS ResultMessage;
    END CATCH
END
GO
