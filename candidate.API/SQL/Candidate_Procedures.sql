-- Procedure to Get Candidate Profile
IF EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[USP_Candidate_GetProfile]') AND type in (N'P', N'PC'))
    DROP PROCEDURE [dbo].[USP_Candidate_GetProfile]
GO

CREATE PROCEDURE USP_Candidate_GetProfile
    @CandidateId INT
AS
BEGIN
    SET NOCOUNT ON;

    -- Table 0: Status
    SELECT 200 AS ResultStatus, 'Success' AS ResultMessage;

    -- Table 1: Data
    SELECT * FROM Tracket_Master_Candidate 
    WHERE CandidateId = @CandidateId AND IsDeleted = 0;
END
GO

-- Procedure to Save (Add/Update) Candidate Profile
IF EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[USP_Candidate_UpdateProfile]') AND type in (N'P', N'PC'))
    DROP PROCEDURE [dbo].[USP_Candidate_UpdateProfile]
GO

CREATE PROCEDURE USP_Candidate_UpdateProfile
    @CandidateId INT,
    @FirstName NVARCHAR(100),
    @LastName NVARCHAR(100),
    @Email NVARCHAR(255),
    @Phone NVARCHAR(20) = NULL,
    @Location NVARCHAR(255) = NULL,
    @Dob NVARCHAR(50) = NULL,
    @Headline NVARCHAR(255) = NULL,
    @About NVARCHAR(1000) = NULL,
    @Website NVARCHAR(255) = NULL,
    @Linkedin NVARCHAR(255) = NULL,
    @Github NVARCHAR(255) = NULL,
    @Portfolio NVARCHAR(255) = NULL,
    @Experience NVARCHAR(MAX) = NULL,
    @Education NVARCHAR(MAX) = NULL,
    @Projects NVARCHAR(MAX) = NULL,
    @Skills NVARCHAR(MAX) = NULL,
    @Languages NVARCHAR(MAX) = NULL,
    @ResumeMetadata NVARCHAR(MAX) = NULL,
    @UpdatedBy NVARCHAR(100) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    IF EXISTS (SELECT 1 FROM Tracket_Master_Candidate WHERE CandidateId = @CandidateId)
    BEGIN
        UPDATE Tracket_Master_Candidate
        SET 
            FirstName = @FirstName,
            LastName = @LastName,
            Email = @Email,
            Phone = @Phone,
            Location = @Location,
            Dob = @Dob,
            Headline = @Headline,
            About = @About,
            Website = @Website,
            Linkedin = @Linkedin,
            Github = @Github,
            Portfolio = @Portfolio,
            ResumeMetadata = @ResumeMetadata,
            UpdatedBy = @UpdatedBy,
            UpdatedDate = GETDATE()
        WHERE CandidateId = @CandidateId;

        SELECT 200 AS ResultStatus, 'Profile updated successfully' AS ResultMessage;
    END
    ELSE
    BEGIN
        INSERT INTO Tracket_Master_Candidate (FirstName, LastName, Email, Phone, Location, Dob, Headline, About, Website, Linkedin, Github, Portfolio, ResumeMetadata, CreatedBy)
        VALUES (@FirstName, @LastName, @Email, @Phone, @Location, @Dob, @Headline, @About, @Website, @Linkedin, @Github, @Portfolio, @ResumeMetadata, @UpdatedBy);

        SELECT 200 AS ResultStatus, 'Profile created successfully' AS ResultMessage;
    END
END
GO
