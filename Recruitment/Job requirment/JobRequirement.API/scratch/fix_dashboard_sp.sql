USE [Job Recruitment]
GO

CREATE OR ALTER PROCEDURE [dbo].[usp_GetDashboardMetricsByDate]
    @StartDate DATETIME = NULL,
    @EndDate DATETIME = NULL
AS
BEGIN
    SET NOCOUNT ON;

    IF @StartDate IS NULL
        SET @StartDate = DATEADD(YEAR, -1, GETDATE());
    
    IF @EndDate IS NULL
        SET @EndDate = GETDATE();

    BEGIN TRY
        SELECT 200 AS ResultStatus, 'Dashboard metrics retrieved successfully' AS ResultMessage;

        -- TABLE 1: Stats
        SELECT 
            (SELECT COUNT(*) FROM Tracket_Master_Job 
             WHERE ISNULL(IsDeleted, 0) = 0 
             AND CreatedDate <= @EndDate) AS OpenPositions,
            (SELECT COUNT(*) FROM Tracket_Master_Candidate 
             WHERE ISNULL(IsDeleted, 0) = 0 
             AND CreatedDate BETWEEN @StartDate AND @EndDate) AS TotalCandidates,
            (SELECT COUNT(*) FROM Tracket_Master_Candidate 
             WHERE ISNULL(IsDeleted, 0) = 0 
             AND HiredDate BETWEEN @StartDate AND @EndDate) AS Hires,
            (SELECT COUNT(*) FROM Tracket_Master_Interview 
             WHERE ISNULL(IsDeleted, 0) = 0 
             AND CreatedDate BETWEEN @StartDate AND @EndDate) AS InterviewsScheduled;

        -- TABLE 2: Hiring Trend
        SELECT 
            FORMAT(c.CreatedDate, 'MMM yyyy') AS [Month],
            COUNT(*) AS [Applied],
            SUM(CASE WHEN c.HiredDate IS NOT NULL THEN 1 ELSE 0 END) AS [Hired],
            SUM(CASE WHEN cs.StageId IS NOT NULL THEN 1 ELSE 0 END) AS [Shortlisted] -- Simplified for now, or use PipelineStage check if possible
        FROM Tracket_Master_Candidate c
        LEFT JOIN Tracket_Master_CandidateStage cs ON c.CandidateId = cs.CandidateId AND cs.IsCurrent = 1
        WHERE ISNULL(c.IsDeleted, 0) = 0
          AND c.CreatedDate BETWEEN @StartDate AND @EndDate
        GROUP BY FORMAT(c.CreatedDate, 'MMM yyyy'), YEAR(c.CreatedDate), MONTH(c.CreatedDate)
        ORDER BY YEAR(c.CreatedDate), MONTH(c.CreatedDate);

        -- TABLE 3: Openings by Department
        SELECT 
            ISNULL(Department, 'Others') AS department,
            COUNT(*) AS [count]
        FROM Tracket_Master_Job
        WHERE ISNULL(IsDeleted, 0) = 0
        GROUP BY Department;

        -- TABLE 4: Recent Applications
        SELECT TOP 6
            c.FirstName + ' ' + ISNULL(c.LastName, '') AS candidateName,
            ISNULL(j.JobTitle, 'General') AS role,
            ISNULL(j.Department, 'General') AS department,
            ISNULL(gm.Name, 'New') AS stage,
            FORMAT(c.CreatedDate, 'dd MMM yyyy') AS appliedTime
        FROM Tracket_Master_Candidate c
        LEFT JOIN Tracket_Master_Job j ON c.JobId = j.JobId
        LEFT JOIN Tracket_Master_CandidateStage cs ON c.CandidateId = cs.CandidateId AND cs.IsCurrent = 1
        LEFT JOIN Tracket_Master_GeneralMaster gm ON cs.StageId = gm.Id AND gm.Category = 'PipelineStage' -- FIXED: Filter by category
        WHERE ISNULL(c.IsDeleted, 0) = 0
        ORDER BY c.CreatedDate DESC;

        -- TABLE 5: Top Recruiters
        SELECT TOP 5
            ISNULL(c.CreatedBy, 'System') AS recruiterName, 
            SUM(CASE WHEN c.HiredDate IS NOT NULL THEN 1 ELSE 0 END) AS hiresMtd,
            COUNT(*) AS pipelineCount,
            0 AS fillRate 
        FROM Tracket_Master_Candidate c
        WHERE ISNULL(c.IsDeleted, 0) = 0
        GROUP BY c.CreatedBy
        ORDER BY pipelineCount DESC;

        -- TABLE 6: Candidate Sources
        SELECT 
            ISNULL(gm.Name, 'Direct Application') AS source,
            COUNT(*) AS [count]
        FROM Tracket_Master_Candidate c
        LEFT JOIN Tracket_Master_GeneralMaster gm ON c.SourceId = gm.Id
        WHERE ISNULL(c.IsDeleted, 0) = 0
        GROUP BY ISNULL(gm.Name, 'Direct Application');

    END TRY
    BEGIN CATCH
        SELECT 500 AS ResultStatus, ERROR_MESSAGE() AS ResultMessage;
    END CATCH
END
GO
