USE TutorDB;
GO

IF EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[USP_Certificates_GetAll]') AND type in (N'P', N'PC'))
    DROP PROCEDURE [dbo].[USP_Certificates_GetAll]
GO

CREATE PROCEDURE USP_Certificates_GetAll
    @CandidateID INT
AS
BEGIN
    SET NOCOUNT ON;
    
    -- Table 0: Status
    SELECT 200 AS ResultStatus, 'Success' AS ResultMessage;
    
    -- Table 1: Data
    SELECT 
        CertificateID,
        CertificateNumber,
        Guid,
        CandidateID,
        CertificateName,
        Issuer,
        TutorName,
        IssuedOn,
        Category,
        CourseID,
        Score,
        Color
    FROM Tracket_Master_Certificates
    WHERE CandidateID = @CandidateID AND IsActive = 1 AND IsDeleted = 0;
END
GO
