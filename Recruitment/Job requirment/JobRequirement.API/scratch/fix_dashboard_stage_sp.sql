
IF EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[USP_GetAllCandidates]') AND type in (N'P', N'PC'))
DROP PROCEDURE [dbo].[USP_GetAllCandidates]
GO

CREATE PROCEDURE [dbo].[USP_GetAllCandidates]
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @Total INT = (SELECT COUNT(*) FROM Tracket_Master_Candidate WHERE ISNULL(IsDeleted, 0) = 0);
    
    -- Table 0: Status & Total
    SELECT 200 AS ResultStatus, 'Success' AS ResultMessage, @Total AS TotalRecords;

    -- Table 1: Data
    SELECT
        c.*,
        ISNULL(CAST(c.Guid AS NVARCHAR(100)), '') AS id,
        ISNULL(c.FirstName + ' ' + c.LastName, '') AS FullName,
        ISNULL(LEFT(c.FirstName, 1) + LEFT(c.LastName, 1), '') AS Initials,
        ISNULL(c.Phone, '') AS PhoneNumber,
        ISNULL(c.LinkedIn, '') AS LinkedInUrl,
        ISNULL(c.FirstName, '') AS FirstName,
        ISNULL(c.LastName, '') AS LastName,
        ISNULL(c.Email, '') AS Email,
        ISNULL(c.Phone, '') AS Phone,
        ISNULL(c.Gender, '') AS Gender,
        ISNULL(c.Address, '') AS Address,
        ISNULL(c.City, '') AS City,
        ISNULL(c.State, '') AS State,
        ISNULL(c.ZipCode, '') AS ZipCode,
        ISNULL(c.Country, '') AS Country,
        ISNULL(c.ResumeUrl, '') AS ResumeUrl,
        ISNULL(c.Rating, 0) AS Rating,
        LOWER(ISNULL(s.StageName, 'Applied')) AS CurrentStage -- Normalized for frontend mapping
    FROM Tracket_Master_Candidate c
    LEFT JOIN Tracket_Master_stage s ON c.CurrentStageId = s.StageId
    WHERE ISNULL(c.IsDeleted, 0) = 0
    ORDER BY c.CreatedDate DESC;
END
GO

IF EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[USP_GetCandidatesDashboard]') AND type in (N'P', N'PC'))
DROP PROCEDURE [dbo].[USP_GetCandidatesDashboard]
GO

CREATE PROCEDURE [dbo].[USP_GetCandidatesDashboard]
    @Search NVARCHAR(100) = ''
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @Total INT = (SELECT COUNT(*) FROM Tracket_Master_Candidate WHERE ISNULL(IsDeleted, 0) = 0 
        AND (FirstName LIKE '%' + @Search + '%' OR LastName LIKE '%' + @Search + '%' OR Email LIKE '%' + @Search + '%'));
    
    -- Table 0: Status & Total
    SELECT 200 AS ResultStatus, 'Success' AS ResultMessage, @Total AS TotalRecords;
    
    -- Table 1: Dashboard Data
    SELECT
        ISNULL(CAST(c.Guid AS NVARCHAR(100)), '') AS id,
        ISNULL(c.FirstName, '') AS firstName,
        ISNULL(c.LastName, '') AS lastName,
        ISNULL(c.Email, '') AS email,
        ISNULL(c.Phone, '') AS phone,
        ISNULL(c.LinkedIn, '') AS linkedInUrl,
        ISNULL(c.ResumeUrl, '') AS resumeUrl,
        ISNULL(c.CreatedDate, GETDATE()) AS appliedDate,
        ISNULL(LEFT(c.FirstName, 1) + LEFT(c.LastName, 1), '') AS initials,
        ISNULL(c.Rating, 0) AS rating,
        LOWER(ISNULL(s.StageName, 'Applied')) AS currentStage -- Normalized for frontend mapping
    FROM Tracket_Master_Candidate c
    LEFT JOIN Tracket_Master_stage s ON c.CurrentStageId = s.StageId
    WHERE ISNULL(c.IsDeleted, 0) = 0
    AND (c.FirstName LIKE '%' + @Search + '%' OR c.LastName LIKE '%' + @Search + '%' OR c.Email LIKE '%' + @Search + '%')
    ORDER BY c.CreatedDate DESC;
END
GO
