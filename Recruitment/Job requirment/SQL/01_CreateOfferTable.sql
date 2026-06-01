-- =============================================
-- Migration: Create Tracket_Master_Offer Table
-- =============================================

IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[Tracket_Master_Offer]') AND type in (N'U'))
BEGIN
    CREATE TABLE Tracket_Master_Offer (
        OfferId BIGINT IDENTITY(1,1) PRIMARY KEY,
        Guid UNIQUEIDENTIFIER DEFAULT NEWID(),
        CandidateId BIGINT NOT NULL,
        JobId BIGINT NOT NULL,
        SalaryPackage NVARCHAR(100) NULL,
        JoiningDate DATETIME NULL,
        ExpirationDate DATETIME NULL,
        SentDate DATETIME NULL,
        Status NVARCHAR(50) DEFAULT 'draft', -- draft, sent, accepted, declined, negotiating, withdrawn
        ClientName NVARCHAR(200) NULL,
        IsDeleted BIT DEFAULT 0,
        CreatedBy NVARCHAR(100) NULL,
        CreatedDate DATETIME DEFAULT GETDATE(),
        UpdatedBy NVARCHAR(100) NULL,
        UpdatedDate DATETIME NULL,
        CreatedFrom NVARCHAR(100) NULL,
        UpdatedFrom NVARCHAR(100) NULL
    );

    -- Create indexes for performance
    CREATE INDEX IX_Tracket_Master_Offer_CandidateId ON Tracket_Master_Offer(CandidateId);
    CREATE INDEX IX_Tracket_Master_Offer_JobId ON Tracket_Master_Offer(JobId);
END
GO
