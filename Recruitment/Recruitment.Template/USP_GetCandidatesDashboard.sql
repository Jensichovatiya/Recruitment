CREATE OR ALTER PROCEDURE [dbo].[USP_GetCandidatesDashboard]
    @Search NVARCHAR(100) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY
        DECLARE @TotalRecords INT;
        SELECT @TotalRecords = COUNT(*) FROM Tracket_Master_Candidate WHERE ISNULL(IsDeleted, 0) = 0;

        -- Result Set 1: Status and Pagination Info
        SELECT 
            200 AS ResultStatus, 
            'Candidates fetched successfully' AS ResultMessage,
            @TotalRecords AS TotalRecords;

        -- Result Set 2: Candidates List
        SELECT 
            c.CandidateId AS id,
            c.FirstName,
            c.LastName,
            ISNULL(c.FirstName, '') + ' ' + ISNULL(c.LastName, '') AS FullName,
            c.Email,
            c.Phone,
            c.LinkedIn AS LinkedInUrl, 
            ISNULL(s.StageName, ISNULL((SELECT TOP 1 ts.StageName FROM Tracket_Master_CandidateStage tcs JOIN Tracket_Master_Stage ts ON tcs.StageId = ts.StageId WHERE tcs.CandidateId = c.CandidateId AND tcs.IsCurrent = 1 ORDER BY tcs.CreatedDate DESC), 'Applied')) AS CurrentStage,
            ISNULL((SELECT TOP 1 Rating FROM Tracket_Candidate_Pipeline_History WHERE CandidateId = c.CandidateId ORDER BY CreatedDate DESC), 0) AS Rating,
            c.Skills,
            c.ResumeUrl,
            CONVERT(VARCHAR(10), c.CreatedDate, 120) AS AppliedDate,
            UPPER(ISNULL(LEFT(c.FirstName, 1), '') + ISNULL(LEFT(c.LastName, 1), '')) AS Initials,
            UPPER(ISNULL(LEFT(c.FirstName, 1), '') + ISNULL(LEFT(c.LastName, 1), '')) AS HeadInitials,
            c.TotalExperience,
            c.ExpectedSalary,
            c.CurrentSalary,
            c.Notes AS AboutInfo,
            ISNULL(c.City, '') + CASE WHEN c.City IS NOT NULL AND c.State IS NOT NULL THEN ', ' ELSE '' END + ISNULL(c.State, '') AS LocationName
        FROM Tracket_Master_Candidate c
        LEFT JOIN Tracket_Master_Stage s ON c.CurrentStageId = s.StageId AND ISNULL(s.IsDeleted, 0) = 0
        WHERE ISNULL(c.IsDeleted, 0) = 0
        AND (@Search IS NULL OR c.FirstName LIKE '%' + @Search + '%' OR c.LastName LIKE '%' + @Search + '%' OR c.Email LIKE '%' + @Search + '%')
        ORDER BY c.CreatedDate DESC;

    END TRY
    BEGIN CATCH
        SELECT 
            500 AS ResultStatus, 
            ERROR_MESSAGE() AS ResultMessage,
            0 AS TotalRecords;
    END CATCH
END
GO
