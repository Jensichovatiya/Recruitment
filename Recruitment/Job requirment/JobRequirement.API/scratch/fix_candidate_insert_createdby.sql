USE [Job Recruitment];
GO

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
        -- FIX: Added CreatedBy and CreatedFrom columns
        INSERT INTO Tracket_Master_Candidate (
            FirstName, LastName, Email, Phone, Address, LinkedIn, PortfolioUrl, NoticePeriod, ExpectedSalary, ResumeUrl, CreatedDate, CreatedBy, CreatedFrom, IsDeleted, JobId
        )
        VALUES (
            @FirstName, @LastName, @Email, @Phone, @CurrentLocation, @LinkedIn, @Portfolio, @NoticePeriod, @ExpectedSalary, @ResumeUrl, GETDATE(), 'System', 'Career Site', 0, @JobId
        );

        DECLARE @CandidateId BIGINT = SCOPE_IDENTITY();

        -- Insert Dynamic Form Answers
        IF EXISTS (SELECT 1 FROM OPENJSON(@JsonData, '$.answers'))
        BEGIN
            INSERT INTO Tracket_Mapping_CandidateFormAnswer (CandidateId, FieldKey, AnswerValue)
            SELECT @CandidateId, [key], [value]
            FROM OPENJSON(@JsonData, '$.answers')
            WITH (
                [key] NVARCHAR(100),
                [value] NVARCHAR(MAX)
            );
        END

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
