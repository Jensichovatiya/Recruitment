USE [Job Recruitment];
GO

-- 1. Create the new table JobApplicationAnswers
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[JobApplicationAnswers]') AND type in (N'U'))
BEGIN
    CREATE TABLE JobApplicationAnswers (
        SQLId BIGINT IDENTITY(1,1) PRIMARY KEY,
        CandidateId BIGINT NOT NULL,
        JobId BIGINT NOT NULL,
        FormId BIGINT NOT NULL,
        FieldKey NVARCHAR(100) NOT NULL,
        FieldName NVARCHAR(200) NULL,
        FieldLabel NVARCHAR(500) NULL,
        FieldType NVARCHAR(50) NULL,
        AnswerValue NVARCHAR(MAX) NULL,
        AnswerJson NVARCHAR(MAX) NULL,
        CreatedAt DATETIME DEFAULT GETDATE()
    );
    
    CREATE NONCLUSTERED INDEX IX_JobApplicationAnswers_CandidateId ON JobApplicationAnswers(CandidateId);
    CREATE NONCLUSTERED INDEX IX_JobApplicationAnswers_JobId ON JobApplicationAnswers(JobId);
    CREATE NONCLUSTERED INDEX IX_JobApplicationAnswers_FormId ON JobApplicationAnswers(FormId);
END
GO

-- 2. Update USP_GetJobForm to return FormId
CREATE OR ALTER PROCEDURE USP_GetJobForm
    @JobId BIGINT
AS
BEGIN
    SET NOCOUNT ON;
    
    IF EXISTS (SELECT 1 FROM JobApplicationForms WHERE JobId = @JobId)
    BEGIN
        SELECT 200 AS ResultStatus, 'Success' AS ResultMessage;
        SELECT FormId, JobId, FormSchema FROM JobApplicationForms WHERE JobId = @JobId;
    END
    ELSE
    BEGIN
        SELECT 404 AS ResultStatus, 'Form not found' AS ResultMessage;
    END
END
GO

-- 3. Create SP to save answers (Flexible for future use)
CREATE OR ALTER PROCEDURE USP_SaveJobApplicationAnswers
    @JsonData NVARCHAR(MAX)
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        DECLARE @CandidateId BIGINT, @JobId BIGINT, @FormId BIGINT;

        SELECT 
            @CandidateId = candidateId,
            @JobId = jobId,
            @FormId = formId
        FROM OPENJSON(@JsonData)
        WITH (
            candidateId BIGINT,
            jobId BIGINT,
            formId BIGINT
        );

        -- Insert Answers
        INSERT INTO JobApplicationAnswers (CandidateId, JobId, FormId, FieldKey, FieldName, FieldLabel, FieldType, AnswerValue, AnswerJson)
        SELECT 
            @CandidateId, 
            @JobId, 
            @FormId,
            [key],
            [name],
            label,
            type,
            value,
            answerJson
        FROM OPENJSON(@JsonData, '$.answers')
        WITH (
            [key] NVARCHAR(100),
            [name] NVARCHAR(200),
            label NVARCHAR(500),
            type NVARCHAR(50),
            value NVARCHAR(MAX),
            answerJson NVARCHAR(MAX) AS JSON
        );

        SELECT 200 AS ResultStatus, 'Answers saved successfully' AS ResultMessage;
    END TRY
    BEGIN CATCH
        SELECT 500 AS ResultStatus, ERROR_MESSAGE() AS ResultMessage;
    END CATCH
END
GO

-- 4. Update usp_PostCandidateApplication to use the new table and capture FormId
CREATE OR ALTER PROCEDURE usp_PostCandidateApplication
    @JsonData NVARCHAR(MAX)
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        DECLARE @JobId BIGINT, @FormId BIGINT, @FirstName NVARCHAR(100), @LastName NVARCHAR(100), @Email NVARCHAR(100),
                @Phone NVARCHAR(20), @CurrentLocation NVARCHAR(200), @LinkedIn NVARCHAR(500),
                @Portfolio NVARCHAR(500), @NoticePeriod NVARCHAR(50), @ExpectedSalary DECIMAL(18,2),
                @ResumeUrl NVARCHAR(MAX);

        SELECT 
            @JobId = jobId,
            @FormId = formId,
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
            formId BIGINT,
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

        -- Fallback to find FormId if not passed from frontend
        IF @FormId IS NULL
        BEGIN
            SELECT TOP 1 @FormId = FormId FROM JobApplicationForms WHERE JobId = @JobId;
        END

        -- Insert Candidate
        INSERT INTO Tracket_Master_Candidate (
            FirstName, LastName, Email, Phone, Address, LinkedIn, PortfolioUrl, NoticePeriod, ExpectedSalary, ResumeUrl, CreatedDate, CreatedBy, CreatedFrom, IsDeleted, JobId
        )
        VALUES (
            @FirstName, @LastName, @Email, @Phone, @CurrentLocation, @LinkedIn, @Portfolio, @NoticePeriod, @ExpectedSalary, @ResumeUrl, GETDATE(), 'System', 'Career Site', 0, @JobId
        );

        DECLARE @CandidateId BIGINT = SCOPE_IDENTITY();

        -- Insert Dynamic Form Answers into NEW table
        IF EXISTS (SELECT 1 FROM OPENJSON(@JsonData, '$.answers'))
        BEGIN
            INSERT INTO JobApplicationAnswers (CandidateId, JobId, FormId, FieldKey, FieldName, FieldLabel, FieldType, AnswerValue, AnswerJson)
            SELECT 
                @CandidateId, 
                @JobId, 
                @FormId,
                [key],
                [name],
                label,
                type,
                value,
                answerJson
            FROM OPENJSON(@JsonData, '$.answers')
            WITH (
                [key] NVARCHAR(100),
                [name] NVARCHAR(200),
                label NVARCHAR(500),
                type NVARCHAR(50),
                value NVARCHAR(MAX),
                answerJson NVARCHAR(MAX) AS JSON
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
