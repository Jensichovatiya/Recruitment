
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
        -- Correctly map the stage name for the frontend colors
        CASE 
            WHEN s.StageName LIKE '%Technical%' THEN 'technical round'
            ELSE ISNULL(s.StageName, 'Applied') 
        END AS currentStage
    FROM Tracket_Master_Candidate c
    LEFT JOIN Tracket_Master_stage s ON c.CurrentStageId = s.StageId
    WHERE ISNULL(c.IsDeleted, 0) = 0
    AND (c.FirstName LIKE '%' + @Search + '%' OR c.LastName LIKE '%' + @Search + '%' OR c.Email LIKE '%' + @Search + '%')
    ORDER BY c.CreatedDate DESC;

END
GO
