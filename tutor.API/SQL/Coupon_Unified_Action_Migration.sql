-- =============================================
-- Coupon Unified Action Migration
-- =============================================

CREATE OR ALTER PROCEDURE USP_Coupon_Action
    @CouponID INT,
    @ActionType NVARCHAR(50),
    @User NVARCHAR(100) = 'System'
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        IF @ActionType = 'Duplicate'
        BEGIN
            INSERT INTO Tracket_Master_Coupon (
                CouponCode, Description, DiscountType, DiscountValue, CourseID,
                StartDate, ExpiryDate, MaxTotalUses, MaxUsesPerUser, MinOrderValue,
                IsActive, IsDeleted, CreatedBy, CreatedDate
            )
            SELECT 
                CouponCode + '_COPY', Description, DiscountType, DiscountValue, CourseID,
                StartDate, ExpiryDate, MaxTotalUses, MaxUsesPerUser, MinOrderValue,
                0, 0, @User, GETDATE()
            FROM Tracket_Master_Coupon
            WHERE CouponID = @CouponID AND IsDeleted = 0;

            SELECT 200 AS ResultStatus, 'Coupon duplicated successfully' AS ResultMessage, SCOPE_IDENTITY() AS CouponID;
        END
        ELSE IF @ActionType = 'ToggleStatus'
        BEGIN
            UPDATE Tracket_Master_Coupon 
            SET IsActive = CASE WHEN IsActive = 1 THEN 0 ELSE 1 END,
                UpdatedBy = @User, UpdatedDate = GETDATE()
            WHERE CouponID = @CouponID AND IsDeleted = 0;

            SELECT 200 AS ResultStatus, 'Status updated successfully' AS ResultMessage;
        END
        ELSE IF @ActionType = 'Delete'
        BEGIN
            UPDATE Tracket_Master_Coupon 
            SET IsDeleted = 1,
                UpdatedBy = @User, UpdatedDate = GETDATE()
            WHERE CouponID = @CouponID AND IsDeleted = 0;

            SELECT 200 AS ResultStatus, 'Coupon deleted successfully' AS ResultMessage;
        END
        ELSE
        BEGIN
            SELECT 400 AS ResultStatus, 'Invalid ActionType' AS ResultMessage;
        END
    END TRY
    BEGIN CATCH
        SELECT 500 AS ResultStatus, ERROR_MESSAGE() AS ResultMessage;
    END CATCH
END
GO
