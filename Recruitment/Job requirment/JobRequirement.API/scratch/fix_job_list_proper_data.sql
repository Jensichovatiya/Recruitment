
IF EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[USP_GetAllJobs]') AND type in (N'P', N'PC'))
DROP PROCEDURE [dbo].[USP_GetAllJobs]
GO

CREATE PROCEDURE [dbo].[USP_GetAllJobs]
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        -- Table 0: API Status
        SELECT 200 AS ResultStatus, 'Success' AS ResultMessage;

        -- Table 1: Job List Data (Aligned with UI and Case-Sensitivity fixes)
        SELECT 
            j.Guid AS id,
            j.JobId,
            j.JobTitle,
            ISNULL(l.LocationName, ISNULL(j.Location, 'Remote')) AS location,
            ISNULL(d.DepartmentName, ISNULL(j.Department, 'General')) AS department,
            ISNULL(j.EmploymentType, 'Full-Time') AS type,
            CASE 
                WHEN j.IsDeleted = 1 THEN 'Closed'
                WHEN j.PublishToCareerPage = 1 THEN 'Published'
                ELSE 'Draft'
            END AS status,
            j.CreatedDate AS postedDate,
            (SELECT COUNT(*) FROM Tracket_Master_Candidate WHERE JobId = j.JobId AND ISNULL(IsDeleted,0) = 0) AS applicants,
            (SELECT COUNT(*) FROM Tracket_Master_Candidate c 
             JOIN Tracket_Master_CandidateStage cs ON c.CandidateId = cs.CandidateId
             JOIN Tracket_Master_stage s ON cs.StageId = s.StageId
             WHERE c.JobId = j.JobId AND s.StageName = 'Applied' AND cs.IsCurrent = 1 AND ISNULL(c.IsDeleted,0) = 0) AS newApplicants,
            (SELECT COUNT(*) FROM Tracket_Master_Candidate c 
             JOIN Tracket_Master_CandidateStage cs ON c.CandidateId = cs.CandidateId
             JOIN Tracket_Master_stage s ON cs.StageId = s.StageId
             WHERE c.JobId = j.JobId AND s.StageName = 'Screening' AND cs.IsCurrent = 1 AND ISNULL(c.IsDeleted,0) = 0) AS shortlisted
        FROM Tracket_Master_job j
        LEFT JOIN Tracket_Master_Location l ON j.LocationId = l.LocationId
        LEFT JOIN Tracket_Master_Department d ON j.DepartmentId = d.DepartmentId
        WHERE ISNULL(j.IsDeleted,0) = 0
        ORDER BY j.CreatedDate DESC;
    END TRY
    BEGIN CATCH
        SELECT 500 AS ResultStatus, ERROR_MESSAGE() AS ResultMessage;
    END CATCH
END
GO
