-- =============================================
-- Course GetActive Migration
-- =============================================

CREATE OR ALTER PROCEDURE USP_Course_GetActive
AS
BEGIN
    SET NOCOUNT ON;
    SELECT CourseID, CourseTitle
    FROM Tracket_Master_Course
    WHERE IsActive = 1 AND IsDeleted = 0;
END
GO
