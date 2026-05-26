CREATE OR ALTER PROCEDURE USP_GetAllJobs
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        SELECT 200 AS ResultStatus, 'Success' AS ResultMessage;

        SELECT 
            j.Guid AS id,
            j.JobId,
            j.JobTitle,
            ISNULL(l.LocationName, j.Location) AS Location,
            ISNULL(d.DepartmentName, j.Department) AS Department,
            ISNULL(et.Name, j.EmploymentType) AS Type,
            CASE 
                WHEN j.IsDeleted = 1 THEN 'Closed'
                WHEN j.PublishToCareerPage = 1 THEN 'Published'
                ELSE 'Draft'
            END AS Status,
            j.PostDate AS PostedDate,
            (SELECT COUNT(*) FROM Tracket_Master_Candidate WHERE JobId = j.JobId AND IsDeleted = 0) AS Applicants,
            (SELECT COUNT(*) FROM Tracket_Master_Candidate c 
             JOIN Tracket_Master_CandidateStage cs ON c.CandidateId = cs.CandidateId
             JOIN Tracket_Master_Stage s ON cs.StageId = s.StageId
             WHERE c.JobId = j.JobId AND s.StageName = 'New Applied' AND cs.IsCurrent = 1) AS NewApplicants,
            (SELECT COUNT(*) FROM Tracket_Master_Candidate c 
             JOIN Tracket_Master_CandidateStage cs ON c.CandidateId = cs.CandidateId
             JOIN Tracket_Master_Stage s ON cs.StageId = s.StageId
             WHERE c.JobId = j.JobId AND s.StageName = 'Shortlisted' AND cs.IsCurrent = 1) AS Shortlisted
        FROM Tracket_Master_job j
        LEFT JOIN Tracket_Master_Location l ON j.LocationId = l.LocationId
        LEFT JOIN Tracket_Master_Department d ON j.DepartmentId = d.DepartmentId
        LEFT JOIN Tracket_Master_GeneralMaster et ON j.EmploymentType = CAST(et.Id AS NVARCHAR(50))
        -- Removed WHERE j.IsDeleted = 0 to allow Closed jobs to appear in the list
        ORDER BY j.PostDate DESC;
    END TRY
    BEGIN CATCH
        SELECT 500 AS ResultStatus, ERROR_MESSAGE() AS ResultMessage;
    END CATCH
END
GO
