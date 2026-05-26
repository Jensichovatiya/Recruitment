CREATE OR ALTER PROCEDURE usp_PostCandidateApplication
    @JsonData NVARCHAR(MAX)
AS
BEGIN
    SET NOCOUNT ON;
    
    -- Extract values from JSON
    DECLARE @FirstName NVARCHAR(100) = JSON_VALUE(@JsonData, '$.firstName');
    DECLARE @LastName NVARCHAR(100) = JSON_VALUE(@JsonData, '$.lastName');
    DECLARE @Email NVARCHAR(100) = JSON_VALUE(@JsonData, '$.email');
    DECLARE @Phone NVARCHAR(20) = JSON_VALUE(@JsonData, '$.phone');
    DECLARE @JobId BIGINT = JSON_VALUE(@JsonData, '$.jobId');
    DECLARE @Location NVARCHAR(100) = JSON_VALUE(@JsonData, '$.currentLocation');
    DECLARE @LinkedIn NVARCHAR(255) = JSON_VALUE(@JsonData, '$.linkedIn');
    DECLARE @Portfolio NVARCHAR(255) = JSON_VALUE(@JsonData, '$.portfolio');
    DECLARE @NoticePeriod NVARCHAR(50) = JSON_VALUE(@JsonData, '$.noticePeriod');
    DECLARE @ExpectedSalary DECIMAL(18,2) = TRY_CAST(JSON_VALUE(@JsonData, '$.expectedSalary') AS DECIMAL(18,2));
    DECLARE @ResumeUrl NVARCHAR(MAX) = JSON_VALUE(@JsonData, '$.resumeUrl');
    
    -- Extract CreatedBy or default to 'CareerSite'
    DECLARE @CreatedBy NVARCHAR(100) = ISNULL(JSON_VALUE(@JsonData, '$.CreatedBy'), 'CareerSite');
    
    BEGIN TRY
        -- Insert into Tracket_Master_Candidate
        -- Note: Adjust column names if they differ in your table
        INSERT INTO Tracket_Master_Candidate (
            FirstName, 
            LastName, 
            Email, 
            Phone, 
            JobId, 
            LinkedIn, 
            PortfolioUrl, 
            NoticePeriod, 
            ExpectedSalary, 
            ResumeUrl, 
            CreatedBy, 
            CreatedDate,
            IsDeleted,
            City,
            CreatedFrom
        )
        VALUES (
            @FirstName, 
            @LastName, 
            @Email, 
            @Phone, 
            @JobId, 
            @LinkedIn, 
            @Portfolio, 
            @NoticePeriod, 
            @ExpectedSalary, 
            @ResumeUrl, 
            @CreatedBy, 
            GETDATE(),
            0,
            @Location,
            'CareerSite'
        );
        
        -- Return success
        SELECT 200 AS ResultStatus, 'Application submitted successfully' AS ResultMessage;
    END TRY
    BEGIN CATCH
        -- Return error
        SELECT 500 AS ResultStatus, ERROR_MESSAGE() AS ResultMessage;
    END CATCH
END
GO
