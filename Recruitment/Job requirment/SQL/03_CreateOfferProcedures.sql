-- =============================================
-- Migration: Create Offer Management Stored Procedures
-- =============================================

-- 1. USP_AddEditOffer
CREATE OR ALTER PROCEDURE [dbo].[USP_AddEditOffer]
    @JsonData NVARCHAR(MAX)
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @OfferId BIGINT
    DECLARE @CandidateId BIGINT
    DECLARE @JobId BIGINT
    DECLARE @SalaryPackage NVARCHAR(100)
    DECLARE @JoiningDate DATETIME
    DECLARE @ExpirationDate DATETIME
    DECLARE @SentDate DATETIME
    DECLARE @Status NVARCHAR(50)
    DECLARE @ClientName NVARCHAR(200)
    DECLARE @UserActionBy NVARCHAR(100)
    DECLARE @SourceFrom NVARCHAR(100)
    
    DECLARE @NewId BIGINT = 0
    DECLARE @ResultStatus INT = 200
    DECLARE @ResultMessage NVARCHAR(MAX) = 'Operation successful'

    SELECT
        @OfferId = ISNULL(JSON_VALUE(@JsonData, '$.offerId'), 0),
        @CandidateId = JSON_VALUE(@JsonData, '$.candidateId'),
        @JobId = JSON_VALUE(@JsonData, '$.jobId'),
        @SalaryPackage = JSON_VALUE(@JsonData, '$.salaryPackage'),
        @JoiningDate = JSON_VALUE(@JsonData, '$.joiningDate'),
        @ExpirationDate = JSON_VALUE(@JsonData, '$.expirationDate'),
        @SentDate = JSON_VALUE(@JsonData, '$.sentDate'),
        @Status = ISNULL(JSON_VALUE(@JsonData, '$.status'), 'draft'),
        @ClientName = JSON_VALUE(@JsonData, '$.clientName'),
        @UserActionBy = JSON_VALUE(@JsonData, '$.userActionBy'),
        @SourceFrom = JSON_VALUE(@JsonData, '$.sourceFrom')

    BEGIN TRY
        IF (@OfferId = 0)
        BEGIN
            INSERT INTO Tracket_Master_Offer
            (
                CandidateId, JobId, SalaryPackage, JoiningDate, ExpirationDate, SentDate, Status, ClientName, CreatedBy, CreatedDate, CreatedFrom, IsDeleted
            )
            VALUES
            (
                @CandidateId, @JobId, @SalaryPackage, @JoiningDate, @ExpirationDate, @SentDate, @Status, @ClientName, @UserActionBy, GETDATE(), @SourceFrom, 0
            )

            SET @NewId = SCOPE_IDENTITY()
            SET @ResultMessage = 'Offer created successfully'
        END
        ELSE
        BEGIN
            UPDATE Tracket_Master_Offer
            SET
                CandidateId = @CandidateId,
                JobId = @JobId,
                SalaryPackage = @SalaryPackage,
                JoiningDate = @JoiningDate,
                ExpirationDate = @ExpirationDate,
                SentDate = @SentDate,
                Status = @Status,
                ClientName = @ClientName,
                UpdatedBy = @UserActionBy,
                UpdatedDate = GETDATE(),
                UpdatedFrom = @SourceFrom
            WHERE OfferId = @OfferId AND IsDeleted = 0

            SET @NewId = @OfferId
            SET @ResultMessage = 'Offer updated successfully'
        END

        -- Return status info
        SELECT @ResultStatus AS ResultStatus, @ResultMessage AS ResultMessage;

        -- Return saved record details in second table
        SELECT *, CAST(Guid AS NVARCHAR(36)) AS GuidStr 
        FROM Tracket_Master_Offer 
        WHERE OfferId = @NewId;
    END TRY
    BEGIN CATCH
        SELECT 500 AS ResultStatus, ERROR_MESSAGE() AS ResultMessage;
    END CATCH
END
GO

-- 2. USP_GetOfferById
CREATE OR ALTER PROCEDURE [dbo].[USP_GetOfferById]
    @OfferId BIGINT
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        SELECT 200 AS ResultStatus, 'Success' AS ResultMessage;
        
        SELECT *, CAST(Guid AS NVARCHAR(36)) AS GuidStr 
        FROM Tracket_Master_Offer 
        WHERE OfferId = @OfferId AND IsDeleted = 0;
    END TRY
    BEGIN CATCH
        SELECT 500 AS ResultStatus, ERROR_MESSAGE() AS ResultMessage;
    END CATCH
END
GO

-- 3. USP_GetLatestOfferByCandidateId
CREATE OR ALTER PROCEDURE [dbo].[USP_GetLatestOfferByCandidateId]
    @CandidateId BIGINT
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        SELECT 200 AS ResultStatus, 'Success' AS ResultMessage;
        
        SELECT TOP 1 *, CAST(Guid AS NVARCHAR(36)) AS GuidStr 
        FROM Tracket_Master_Offer 
        WHERE CandidateId = @CandidateId AND IsDeleted = 0
        ORDER BY CreatedDate DESC;
    END TRY
    BEGIN CATCH
        SELECT 500 AS ResultStatus, ERROR_MESSAGE() AS ResultMessage;
    END CATCH
END
GO

-- 4. USP_DeleteOffer
CREATE OR ALTER PROCEDURE [dbo].[USP_DeleteOffer]
    @OfferId BIGINT
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        UPDATE Tracket_Master_Offer 
        SET IsDeleted = 1, UpdatedDate = GETDATE() 
        WHERE OfferId = @OfferId;
        
        SELECT 200 AS ResultStatus, 'Offer deleted successfully' AS ResultMessage;
    END TRY
    BEGIN CATCH
        SELECT 500 AS ResultStatus, ERROR_MESSAGE() AS ResultMessage;
    END CATCH
END
GO
