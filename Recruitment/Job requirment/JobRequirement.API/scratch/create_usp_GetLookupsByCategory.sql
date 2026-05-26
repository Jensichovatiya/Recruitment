USE [Job Recruitment]
GO

CREATE OR ALTER PROCEDURE [dbo].[usp_GetLookupsByCategory]
    @Category NVARCHAR(100)
AS
BEGIN
    SET NOCOUNT ON;

    -- Generic lookup fetch from GeneralMaster table
    SELECT 
        CAST(Id AS NVARCHAR(100)) AS Id,
        Name
    FROM Tracket_Master_GeneralMaster
    WHERE Category = @Category
      AND IsActive = 1
      AND ISNULL(IsDeleted, 0) = 0
    ORDER BY SortOrder ASC, Name ASC;
END
GO
