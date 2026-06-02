-- =============================================
-- Coupon CourseIDs Migration
-- =============================================

-- Add CourseIDs column if not exists
IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('Tracket_Master_Coupon') AND name = 'CourseIDs')
BEGIN
    ALTER TABLE Tracket_Master_Coupon ADD CourseIDs NVARCHAR(MAX) NULL;
END
GO

-- Update Upsert SP to include CourseIDs
CREATE OR ALTER PROCEDURE USP_Coupon_Upsert
    @CouponID INT,
    @CouponCode NVARCHAR(50),
    @Description NVARCHAR(MAX) = NULL,
    @DiscountType NVARCHAR(20),
    @DiscountValue DECIMAL(18,2),
    @CourseID INT = NULL,
    @CourseIDs NVARCHAR(MAX) = NULL,
    @StartDate DATETIME,
    @ExpiryDate DATETIME = NULL,
    @MaxTotalUses INT = NULL,
    @MaxUsesPerUser INT = NULL,
    @MinOrderValue DECIMAL(18,2) = NULL,
    @IsActive BIT,
    @User NVARCHAR(100) = 'System'
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        IF @CouponID = 0
        BEGIN
            INSERT INTO Tracket_Master_Coupon (
                CouponCode, Description, DiscountType, DiscountValue, CourseID, CourseIDs,
                StartDate, ExpiryDate, MaxTotalUses, MaxUsesPerUser, MinOrderValue,
                IsActive, IsDeleted, CreatedBy, CreatedDate
            )
            VALUES (
                @CouponCode, @Description, @DiscountType, @DiscountValue, @CourseID, @CourseIDs,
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
                CourseIDs = @CourseIDs,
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

-- Update GetAll SP to filter by CourseIDs as well
CREATE OR ALTER PROCEDURE USP_Coupon_GetAll
    @CourseID INT = NULL
AS
BEGIN
    SET NOCOUNT ON;
    SELECT * FROM Tracket_Master_Coupon 
    WHERE IsDeleted = 0
    AND (@CourseID IS NULL 
         OR CourseID = @CourseID 
         OR ',' + CourseIDs + ',' LIKE '%,' + CAST(@CourseID AS NVARCHAR) + ',%')
    ORDER BY CreatedDate DESC;
END
GO
