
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
        ISNULL(SUBSTRING(c.FirstName, 1, 1) + SUBSTRING(c.LastName, 1, 1), '') AS Initials,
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
        ISNULL(c.ResumeUrl, '') AS ResumeUrl
    FROM Tracket_Master_Candidate c
    WHERE ISNULL(c.IsDeleted, 0) = 0
    ORDER BY c.CreatedDate DESC;
END
GO
