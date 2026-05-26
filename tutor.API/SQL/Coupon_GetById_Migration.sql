-- =============================================
-- Coupon GetById Migration (With Status Code)
-- =============================================

CREATE OR ALTER PROCEDURE USP_Coupon_GetById
    @CouponID INT
AS
BEGIN
    SET NOCOUNT ON;
    IF EXISTS (SELECT 1 FROM Tracket_Master_Coupon WHERE CouponID = @CouponID AND IsDeleted = 0)
    BEGIN
        SELECT 200 AS ResultStatus, 'Success' AS ResultMessage, * 
        FROM Tracket_Master_Coupon 
        WHERE CouponID = @CouponID AND IsDeleted = 0;
    END
    ELSE
    BEGIN
        SELECT 404 AS ResultStatus, 'Coupon not found' AS ResultMessage;
    END
END
GO
