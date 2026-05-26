-- =============================================
-- Coupon Migration
-- =============================================

CREATE TABLE Tracket_Master_Coupon (
    CouponID INT IDENTITY(1,1) PRIMARY KEY,
    CouponCode NVARCHAR(50) NOT NULL,
    Description NVARCHAR(255) NULL,
    DiscountType NVARCHAR(20) NOT NULL, -- 'Percentage', 'Fixed'
    DiscountValue DECIMAL(18,2) NOT NULL,
    CourseID INT NULL, -- NULL means global, or specific course
    StartDate DATETIME NOT NULL,
    ExpiryDate DATETIME NULL,
    MaxTotalUses INT NULL, -- NULL means unlimited
    MaxUsesPerUser INT NULL,
    MinOrderValue DECIMAL(18,2) NULL,
    IsActive BIT DEFAULT 1,
    IsDeleted BIT DEFAULT 0,
    CreatedBy NVARCHAR(100) NULL,
    CreatedDate DATETIME DEFAULT GETDATE(),
    UpdatedBy NVARCHAR(100) NULL,
    UpdatedDate DATETIME NULL
);
GO

CREATE OR ALTER PROCEDURE USP_Coupon_Upsert
    @CouponID INT = 0,
    @CouponCode NVARCHAR(50),
    @Description NVARCHAR(255) = NULL,
    @DiscountType NVARCHAR(20),
    @DiscountValue DECIMAL(18,2),
    @CourseID INT = NULL,
    @StartDate DATETIME,
    @ExpiryDate DATETIME = NULL,
    @MaxTotalUses INT = NULL,
    @MaxUsesPerUser INT = NULL,
    @MinOrderValue DECIMAL(18,2) = NULL,
    @IsActive BIT = 1,
    @User NVARCHAR(100) = 'System'
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        IF @CouponID = 0
        BEGIN
            INSERT INTO Tracket_Master_Coupon (
                CouponCode, Description, DiscountType, DiscountValue, CourseID,
                StartDate, ExpiryDate, MaxTotalUses, MaxUsesPerUser, MinOrderValue,
                IsActive, IsDeleted, CreatedBy, CreatedDate
            )
            VALUES (
                @CouponCode, @Description, @DiscountType, @DiscountValue, @CourseID,
                @StartDate, @ExpiryDate, @MaxTotalUses, @MaxUsesPerUser, @MinOrderValue,
                @IsActive, 0, @User, GETDATE()
            );
            
            SELECT 200 AS ResultStatus, 'Coupon created successfully' AS ResultMessage, SCOPE_IDENTITY() AS CouponID;
        END
        ELSE
        BEGIN
            UPDATE Tracket_Master_Coupon
            SET CouponCode = @CouponCode,
                Description = @Description,
                DiscountType = @DiscountType,
                DiscountValue = @DiscountValue,
                CourseID = @CourseID,
                StartDate = @StartDate,
                ExpiryDate = @ExpiryDate,
                MaxTotalUses = @MaxTotalUses,
                MaxUsesPerUser = @MaxUsesPerUser,
                MinOrderValue = @MinOrderValue,
                IsActive = @IsActive,
                UpdatedBy = @User,
                UpdatedDate = GETDATE()
            WHERE CouponID = @CouponID AND IsDeleted = 0;

            SELECT 200 AS ResultStatus, 'Coupon updated successfully' AS ResultMessage, @CouponID AS CouponID;
        END
    END TRY
    BEGIN CATCH
        SELECT 500 AS ResultStatus, ERROR_MESSAGE() AS ResultMessage;
    END CATCH
END
GO

CREATE OR ALTER PROCEDURE USP_Coupon_GetAll
    @CourseID INT = NULL
AS
BEGIN
    SET NOCOUNT ON;
    SELECT * FROM Tracket_Master_Coupon 
    WHERE IsDeleted = 0 
      AND (@CourseID IS NULL OR CourseID = @CourseID)
    ORDER BY CreatedDate DESC;
END
GO

CREATE OR ALTER PROCEDURE USP_Coupon_Delete
    @CouponID INT,
    @User NVARCHAR(100) = 'System'
AS
BEGIN
    SET NOCOUNT ON;
    UPDATE Tracket_Master_Coupon 
    SET IsDeleted = 1, UpdatedBy = @User, UpdatedDate = GETDATE() 
    WHERE CouponID = @CouponID;
    
    SELECT 200 AS ResultStatus, 'Coupon deleted successfully' AS ResultMessage;
END
GO
