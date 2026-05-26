-- Table to store job application forms
CREATE TABLE JobApplicationForms (
    FormId BIGINT IDENTITY(1,1) PRIMARY KEY,
    JobId BIGINT NOT NULL,
    FormSchema NVARCHAR(MAX) NOT NULL,
    CreatedAt DATETIME DEFAULT GETDATE(),
    UpdatedAt DATETIME DEFAULT GETDATE()
);

-- Index for faster lookup
CREATE NONCLUSTERED INDEX IX_JobApplicationForms_JobId ON JobApplicationForms(JobId);
GO

-- Stored Procedure to Save/Update Form
CREATE PROCEDURE USP_SaveJobForm
    @JobId BIGINT,
    @FormSchema NVARCHAR(MAX)
AS
BEGIN
    SET NOCOUNT ON;
    
    IF EXISTS (SELECT 1 FROM JobApplicationForms WHERE JobId = @JobId)
    BEGIN
        UPDATE JobApplicationForms
        SET FormSchema = @FormSchema, UpdatedAt = GETDATE()
        WHERE JobId = @JobId;
        
        SELECT 200 AS ResultStatus, 'Form updated successfully' AS ResultMessage;
    END
    ELSE
    BEGIN
        INSERT INTO JobApplicationForms (JobId, FormSchema)
        VALUES (@JobId, @FormSchema);
        
        SELECT 201 AS ResultStatus, 'Form saved successfully' AS ResultMessage;
    END
END
GO

-- Stored Procedure to Get Form
CREATE PROCEDURE USP_GetJobForm
    @JobId BIGINT
AS
BEGIN
    SET NOCOUNT ON;
    
    IF EXISTS (SELECT 1 FROM JobApplicationForms WHERE JobId = @JobId)
    BEGIN
        SELECT 200 AS ResultStatus, 'Success' AS ResultMessage;
        SELECT JobId, FormSchema FROM JobApplicationForms WHERE JobId = @JobId;
    END
    ELSE
    BEGIN
        SELECT 404 AS ResultStatus, 'Form not found' AS ResultMessage;
    END
END
GO
