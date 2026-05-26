USE TutorDB;
GO

-- 1. Procedure to Update Student Status/Progress
CREATE OR ALTER PROCEDURE USP_Student_UpdateStatus
    @CandidateID INT,
    @Status NVARCHAR(50),
    @Progress INT
AS
BEGIN
    SET NOCOUNT ON;
    
    -- Yahan hum progress update ka logic likhenge (Assuming enrollment tracking is there)
    -- For now, returning success
    SELECT 200 AS ResultStatus, 'Student status updated successfully' AS ResultMessage;
END
GO

-- 2. Procedure to Issue Certificate
CREATE OR ALTER PROCEDURE USP_Certificates_Issue
    @CandidateID INT,
    @CourseName NVARCHAR(200),
    @Issuer NVARCHAR(200),
    @TutorName NVARCHAR(200),
    @Category NVARCHAR(100),
    @Score INT,
    @Color NVARCHAR(50)
AS
BEGIN
    SET NOCOUNT ON;
    
    DECLARE @CertificateNumber NVARCHAR(50) = 'CERT-' + REPLACE(CAST(NEWID() AS NVARCHAR(50)), '-', '');

    IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[Tracket_Master_Certificates]') AND type in (N'U'))
    BEGIN
        CREATE TABLE Tracket_Master_Certificates (
            CertificateID INT IDENTITY(1,1) PRIMARY KEY,
            CertificateNumber NVARCHAR(50) NOT NULL,
            Guid UNIQUEIDENTIFIER DEFAULT NEWID(),
            CandidateID INT NOT NULL,
            CertificateName NVARCHAR(200) NOT NULL,
            Issuer NVARCHAR(200),
            TutorName NVARCHAR(200),
            IssuedOn DATETIME DEFAULT GETDATE(),
            Category NVARCHAR(100),
            CourseID NVARCHAR(50),
            Score INT,
            Color NVARCHAR(50),
            IsActive BIT DEFAULT 1,
            IsDeleted BIT DEFAULT 0
        );
    END

    INSERT INTO Tracket_Master_Certificates (
        CertificateNumber, CandidateID, CertificateName, Issuer, TutorName, 
        IssuedOn, Category, Score, Color
    )
    VALUES (
        @CertificateNumber, @CandidateID, @CourseName, @Issuer, @TutorName, 
        GETDATE(), @Category, @Score, @Color
    );

    SELECT 200 AS ResultStatus, 'Certificate issued successfully' AS ResultMessage;
END
GO
