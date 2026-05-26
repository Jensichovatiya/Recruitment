-- =============================================
-- Course Duplicate Migration
-- =============================================

CREATE OR ALTER PROCEDURE USP_Course_Duplicate
    @Id INT,
    @CreatedBy NVARCHAR(100) = 'System'
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        IF NOT EXISTS (SELECT 1 FROM Tracket_Master_Course WHERE CourseID = @Id)
        BEGIN
            SELECT 404 AS ResultStatus, 'Course not found' AS ResultMessage;
            RETURN;
        END

        INSERT INTO Tracket_Master_Course (
            CourseTitle, Subtitle, Description, Category, [Level], [Language], CoverImage,
            CurriculumData, ExamData, IsPaid, Price, Discount,
            AllowQA, EnableForum, AllowDownloads, DripFeed, AutoCaptions,
            IsActive, IsDeleted, CreatedBy, CreatedDate, SourceFrom
        )
        SELECT 
            CourseTitle + ' (Copy)', Subtitle, Description, Category, [Level], [Language], CoverImage,
            CurriculumData, ExamData, IsPaid, Price, Discount,
            AllowQA, EnableForum, AllowDownloads, DripFeed, AutoCaptions,
            1, 0, @CreatedBy, GETDATE(), SourceFrom
        FROM Tracket_Master_Course
        WHERE CourseID = @Id;

        SELECT 200 AS ResultStatus, 'Course duplicated successfully' AS ResultMessage, SCOPE_IDENTITY() AS CourseID;
    END TRY
    BEGIN CATCH
        SELECT 500 AS ResultStatus, ERROR_MESSAGE() AS ResultMessage;
    END CATCH
END
GO
