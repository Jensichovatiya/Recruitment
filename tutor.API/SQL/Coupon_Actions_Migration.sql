-- =============================================
-- Coupon Actions Migration (Duplicate & Toggle)
-- =============================================

CREATE OR ALTER PROCEDURE USP_Coupon_Duplicate
    @CouponID INT,
    @User NVARCHAR(100) = 'System'
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        INSERT INTO Tracket_Master_Coupon (
            CouponCode, Description, DiscountType, DiscountValue, CourseID,
            StartDate, ExpiryDate, MaxTotalUses, MaxUsesPerUser, MinOrderValue,
            IsActive, IsDeleted, CreatedBy, CreatedDate
        )
        SELECT 
            CouponCode + '_COPY', Description, DiscountType, DiscountValue, CourseID,
            StartDate, ExpiryDate, MaxTotalUses, MaxUsesPerUser, MinOrderValue,
            0, 0, @User, GETDATE() -- Set inactive by default on duplicate
        FROM Tracket_Master_Coupon
        WHERE CouponID = @CouponID AND IsDeleted = 0;

        SELECT 200 AS ResultStatus, 'Coupon duplicated successfully' AS ResultMessage, SCOPE_IDENTITY() AS CouponID;
    END TRY
    BEGIN CATCH
        SELECT 500 AS ResultStatus, ERROR_MESSAGE() AS ResultMessage;
    END CATCH
END
GO

CREATE OR ALTER PROCEDURE USP_Coupon_ToggleStatus
    @CouponID INT,
    @IsActive BIT = NULL, -- If NULL, toggle. If specified, set to that value.
    @User NVARCHAR(100) = 'System'
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        IF @IsActive IS NULL
        BEGIN
            UPDATE Tracket_Master_Coupon 
            SET IsActive = CASE WHEN IsActive = 1 THEN 0 ELSE 1 END,
                UpdatedBy = @User, UpdatedDate = GETDATE()
            WHERE CouponID = @CouponID AND IsDeleted = 0;
        END
        ELSE
        BEGIN
            UPDATE Tracket_Master_Coupon 
            SET IsActive = @IsActive,
                UpdatedBy = @User, UpdatedDate = GETDATE()
            WHERE CouponID = @CouponID AND IsDeleted = 0;
        END

        SELECT 200 AS ResultStatus, 'Status updated successfully' AS ResultMessage;
    END TRY
    BEGIN CATCH
        SELECT 500 AS ResultStatus, ERROR_MESSAGE() AS ResultMessage;
    END CATCH
END
GO
