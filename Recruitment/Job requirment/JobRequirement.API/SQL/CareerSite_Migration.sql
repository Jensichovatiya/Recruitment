-- Phase 1: Global Job Listing
CREATE OR ALTER PROCEDURE usp_GetCareerSiteJobList
    @Department NVARCHAR(100) = NULL,
    @Location NVARCHAR(100) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        SELECT 200 AS ResultStatus, 'Success' AS ResultMessage;

        SELECT 
            j.Guid AS [id],
            j.JobId,
            j.JobTitle,
            j.PostDate AS PostedDate,
            CONCAT(j.MinSalary, ' - ', j.MaxSalary) AS SalaryRange,
            ISNULL(d.DepartmentName, j.Department) AS Department,
            ISNULL(l.LocationName, j.Location) AS Location,
            ISNULL(et.Name, j.EmploymentType) AS EmploymentType
        FROM Tracket_Master_job j
        LEFT JOIN Tracket_Master_Department d ON j.DepartmentId = d.DepartmentId
        LEFT JOIN Tracket_Master_Location l ON j.LocationId = l.LocationId
        LEFT JOIN Tracket_Master_GeneralMaster et ON j.EmploymentType = CAST(et.Id AS NVARCHAR(50))
        WHERE j.IsDeleted = 0
        AND (@Department IS NULL OR ISNULL(d.DepartmentName, j.Department) = @Department)
        AND (@Location IS NULL OR ISNULL(l.LocationName, j.Location) = @Location);
    END TRY
    BEGIN CATCH
        SELECT 500 AS ResultStatus, ERROR_MESSAGE() AS ResultMessage;
    END CATCH
END
GO

-- Phase 2: Job Detail View
CREATE OR ALTER PROCEDURE usp_GetJobDetailsForCareerSite
    @JobId NVARCHAR(50)
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        SELECT 200 AS ResultStatus, 'Success' AS ResultMessage;

        -- Job Details
        SELECT 
            j.Guid AS [id],
            j.JobId,
            j.JobTitle,
            j.JobDescription,
            '' AS Responsibilities,
            '' AS Requirements,
            '' AS Benefits,
            j.Experience,
            j.Openings,
            j.ClosingDate,
            ISNULL(d.DepartmentName, j.Department) AS Department,
            ISNULL(l.LocationName, j.Location) AS Location,
            ISNULL(et.Name, j.EmploymentType) AS EmploymentType
        FROM Tracket_Master_job j
        LEFT JOIN Tracket_Master_Department d ON j.DepartmentId = d.DepartmentId
        LEFT JOIN Tracket_Master_Location l ON j.LocationId = l.LocationId
        LEFT JOIN Tracket_Master_GeneralMaster et ON j.EmploymentType = CAST(et.Id AS NVARCHAR(50))
        WHERE (j.Guid = @JobId OR CAST(j.JobId AS NVARCHAR(50)) = @JobId)
        AND j.IsDeleted = 0;

        -- Skills Mapping (Splitting the comma-separated string from the job table)
        SELECT LTRIM(RTRIM(value)) AS SkillName
        FROM Tracket_Master_job j
        CROSS APPLY STRING_SPLIT(ISNULL(j.RequiredSkills, ''), ',')
        WHERE (j.Guid = @JobId OR CAST(j.JobId AS NVARCHAR(50)) = @JobId)
        AND value <> '';

    END TRY
    BEGIN CATCH
        SELECT 500 AS ResultStatus, ERROR_MESSAGE() AS ResultMessage;
    END CATCH
END
GO

-- Phase 3: Dynamic Application Form Submission
CREATE OR ALTER PROCEDURE usp_PostCandidateApplication
    @JsonData NVARCHAR(MAX)
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        DECLARE @JobId BIGINT, @FirstName NVARCHAR(100), @LastName NVARCHAR(100), @Email NVARCHAR(100),
                @Phone NVARCHAR(20), @CurrentLocation NVARCHAR(200), @LinkedIn NVARCHAR(500),
                @Portfolio NVARCHAR(500), @NoticePeriod NVARCHAR(50), @ExpectedSalary DECIMAL(18,2),
                @ResumeUrl NVARCHAR(MAX);

        SELECT 
            @JobId = jobId,
            @FirstName = firstName,
            @LastName = lastName,
            @Email = email,
            @Phone = phone,
            @CurrentLocation = currentLocation,
            @LinkedIn = linkedIn,
            @Portfolio = portfolio,
            @NoticePeriod = noticePeriod,
            @ExpectedSalary = expectedSalary,
            @ResumeUrl = resumeUrl
        FROM OPENJSON(@JsonData)
        WITH (
            jobId BIGINT,
            firstName NVARCHAR(100),
            lastName NVARCHAR(100),
            email NVARCHAR(100),
            phone NVARCHAR(20),
            currentLocation NVARCHAR(200),
            linkedIn NVARCHAR(500),
            portfolio NVARCHAR(500),
            noticePeriod NVARCHAR(50),
            expectedSalary DECIMAL(18,2),
            resumeUrl NVARCHAR(MAX)
        );

        -- Insert Candidate
        INSERT INTO Tracket_Master_Candidate (
            FirstName, LastName, Email, Phone, Address, LinkedIn, PortfolioUrl, NoticePeriod, ExpectedSalary, ResumeUrl, CreatedDate, IsDeleted, JobId
        )
        VALUES (
            @FirstName, @LastName, @Email, @Phone, @CurrentLocation, @LinkedIn, @Portfolio, @NoticePeriod, @ExpectedSalary, @ResumeUrl, GETDATE(), 0, @JobId
        );

        DECLARE @CandidateId BIGINT = SCOPE_IDENTITY();

        -- Automatically place in initial stage of the pipeline assigned to the job
        DECLARE @InitialStageId BIGINT;
        SELECT TOP 1 @InitialStageId = ps.StageId
        FROM Tracket_Master_job j
        JOIN Tracket_Master_Pipeline p ON j.JobPipelineId = p.PipelineId
        JOIN Tracket_Mapping_PipelineStage ps ON p.PipelineId = ps.PipelineId
        WHERE j.JobId = @JobId AND ISNULL(ps.IsDeleted, 0) = 0
        ORDER BY ps.DisplayOrder ASC;

        -- Fallback to default pipeline if job has no pipeline assigned
        IF @InitialStageId IS NULL
        BEGIN
            SELECT TOP 1 @InitialStageId = ps.StageId
            FROM Tracket_Master_Pipeline p
            JOIN Tracket_Mapping_PipelineStage ps ON p.PipelineId = ps.PipelineId
            WHERE p.IsDefaultPipeline = 1 AND ISNULL(ps.IsDeleted, 0) = 0
            ORDER BY ps.DisplayOrder ASC;
        END

        -- Insert into Candidate Stage tracking
        IF @InitialStageId IS NOT NULL
        BEGIN
            INSERT INTO Tracket_Master_CandidateStage (CandidateId, StageId, IsCurrent, IsDeleted, CreatedBy, CreatedDate)
            VALUES (@CandidateId, @InitialStageId, 1, 0, 'System', GETDATE());
        END

        SELECT 200 AS ResultStatus, 'Application submitted successfully' AS ResultMessage;
    END TRY
    BEGIN CATCH
        SELECT 500 AS ResultStatus, ERROR_MESSAGE() AS ResultMessage;
    END CATCH
END
GO
