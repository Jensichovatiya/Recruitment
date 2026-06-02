-- =============================================
-- Tutor Invoice Stored Procedure Migration
-- =============================================

CREATE OR ALTER PROCEDURE USP_Invoice_GetAll
    @TutorID INT
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @JsonResult NVARCHAR(MAX);

    SET @JsonResult = (
        SELECT 
            'inv' + CAST(p.PayoutID AS NVARCHAR(20)) AS id,
            'TKR/2026-27/' + RIGHT('00000' + CAST(p.PayoutID AS NVARCHAR(20)), 5) AS number,
            CONVERT(VARCHAR(10), p.PayoutDate, 120) AS issuedAt,
            CONVERT(VARCHAR(10), p.PeriodStart, 120) AS periodStart,
            CONVERT(VARCHAR(10), p.PeriodEnd, 120) AS periodEnd,
            CASE 
                WHEN p.Status = 'paid' THEN 'paid'
                WHEN p.Status = 'failed' THEN 'overdue'
                ELSE 'issued'
            END AS status,
            CASE WHEN p.Status = 'paid' THEN CONVERT(VARCHAR(10), p.PayoutDate, 120) ELSE NULL END AS paidAt,
            
            -- Recipient details (from Tracket_Master_TutorApplication)
            NULLIF(t.FullName, '') AS recipientName,
            CASE WHEN LEN(ISNULL(t.TaxID, '')) = 15 THEN t.TaxID ELSE NULL END AS recipientGstin,
            CASE 
                WHEN LEN(ISNULL(t.TaxID, '')) = 10 THEN t.TaxID 
                WHEN LEN(ISNULL(t.TaxID, '')) = 15 THEN SUBSTRING(t.TaxID, 3, 10) 
                ELSE NULL 
            END AS recipientPan,
            NULLIF(t.Location, '') AS recipientState,
            
            -- Supplier details (Tracket platform)
            'Tracket Technologies Pvt Ltd' AS supplierName,
            '27AAACT5678G1Z3' AS supplierGstin,
            'Maharashtra' AS supplierState,
            
            -- Dynamic line item list
            JSON_QUERY((
                SELECT 
                    'Platform fee — Course sales (' + FORMAT(p.PeriodStart, 'MMM yyyy') + ')' AS description,
                    '999293' AS hsn,
                    ISNULL(NULLIF(p.TxnCount, 0), 1) AS qty,
                    CAST(ROUND(CAST(ROUND(p.PlatformFee / 1.18, 2) AS DECIMAL(18,2)) / ISNULL(NULLIF(p.TxnCount, 0), 1), 2) AS DECIMAL(18,2)) AS unitPrice,
                    CAST(ROUND(p.PlatformFee / 1.18, 2) AS DECIMAL(18,2)) AS amount
                FOR JSON PATH
            )) AS lines,
            
            -- GST and Tax Computations (18% GST built-in to PlatformFee)
            CAST(ROUND(p.PlatformFee / 1.18, 2) AS DECIMAL(18,2)) AS taxableValue,
            
            CASE 
                WHEN t.Location LIKE '%Maharashtra%' THEN CAST(ROUND((p.PlatformFee / 1.18) * 0.09, 2) AS DECIMAL(18,2))
                ELSE 0 
            END AS cgst,
            
            CASE 
                WHEN t.Location LIKE '%Maharashtra%' THEN CAST(ROUND((p.PlatformFee / 1.18) * 0.09, 2) AS DECIMAL(18,2))
                ELSE 0 
            END AS sgst,
            
            CASE 
                WHEN t.Location NOT LIKE '%Maharashtra%' OR t.Location IS NULL OR t.Location = '' THEN CAST(ROUND((p.PlatformFee / 1.18) * 0.18, 2) AS DECIMAL(18,2))
                ELSE 0 
            END AS igst,
            
            p.TdsWithheld AS tdsWithheld,
            p.PlatformFee AS total,
            p.Amount AS netPayable,
            NULLIF(t.Location, '') AS placeOfSupply,
            
            CASE 
                WHEN t.Location NOT LIKE '%Maharashtra%' OR t.Location IS NULL OR t.Location = '' THEN 1 
                ELSE 0 
            END AS isInterState
            
        FROM Tracket_Master_Payout p
        LEFT JOIN Tracket_Master_TutorApplication t ON p.TutorID = t.TutorID
        WHERE p.TutorID = @TutorID AND p.IsDeleted = 0 AND p.PlatformFee > 0
        ORDER BY p.PayoutDate DESC
        FOR JSON PATH
    );

    IF @JsonResult IS NULL
    BEGIN
        SELECT 200 AS StatusCode, 'Success' AS Message, JSON_QUERY('[]') AS Data FOR JSON PATH, WITHOUT_ARRAY_WRAPPER;
    END
    ELSE
    BEGIN
        SELECT 200 AS StatusCode, 'Success' AS Message, JSON_QUERY(@JsonResult) AS Data FOR JSON PATH, WITHOUT_ARRAY_WRAPPER;
    END
END
GO
