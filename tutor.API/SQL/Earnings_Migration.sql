-- Create Table for Transactions
CREATE TABLE Tracket_Master_Transaction (
    TransactionID INT IDENTITY(1,1) PRIMARY KEY,
    TutorID INT NOT NULL,
    TxnCode NVARCHAR(20) NOT NULL,
    CourseName NVARCHAR(100) NOT NULL,
    StudentName NVARCHAR(100) NOT NULL,
    Amount DECIMAL(18,2) NOT NULL,
    Fee DECIMAL(18,2) NOT NULL,
    NetAmount DECIMAL(18,2) NOT NULL,
    CreatedDate DATETIME DEFAULT GETDATE(),
    IsDeleted BIT DEFAULT 0
);
GO

-- Seed Transactions Data
IF NOT EXISTS (SELECT 1 FROM Tracket_Master_Transaction)
BEGIN
    INSERT INTO Tracket_Master_Transaction (TutorID, TxnCode, CourseName, StudentName, Amount, Fee, NetAmount, CreatedDate)
    VALUES 
    (1, 'TX-2231', 'React.js Pro', 'Aisha N.', 1399, -420, 979, DATEADD(hour, -2, GETDATE())),
    (1, 'TX-2230', 'TypeScript Deep Dive', 'Vikram T.', 1499, -450, 1049, DATEADD(hour, -5, GETDATE())),
    (1, 'TX-2229', 'React.js Pro', 'Priya M.', 1399, -420, 979, DATEADD(hour, -12, GETDATE())),
    (1, 'TX-2228', 'System Design', 'Karan M.', 2499, -750, 1749, DATEADD(day, -1, GETDATE())),
    (1, 'TX-2227', 'TypeScript Deep Dive', 'Sneha R.', 1499, -450, 1049, DATEADD(day, -1, GETDATE()));
END
GO

-- Create SP for Get Earnings
CREATE OR ALTER PROCEDURE USP_Earnings_GetAll
    @TutorID INT
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @JsonResult NVARCHAR(MAX);

    SET @JsonResult = (
        SELECT 
            -- Summary Stats
            JSON_QUERY((
                SELECT 
                    (SELECT ISNULL(SUM(NetAmount), 0) FROM Tracket_Master_Transaction WHERE TutorID = @TutorID AND IsDeleted = 0) AS lifetimeEarnings, 
                    (SELECT ISNULL(SUM(NetAmount), 0) FROM Tracket_Master_Transaction WHERE TutorID = @TutorID AND CreatedDate >= DATEADD(month, DATEDIFF(month, 0, GETDATE()), 0) AND IsDeleted = 0) AS thisMonth,
                    ISNULL((SELECT SUM(NetAmount) FROM Tracket_Master_Transaction WHERE TutorID = @TutorID AND IsDeleted = 0), 0) - 
                    ISNULL((SELECT SUM(Amount) FROM Tracket_Master_Payout WHERE TutorID = @TutorID AND Status = 'paid' AND IsDeleted = 0), 0) AS availableBalance,
                    (SELECT ISNULL(SUM(NetAmount), 0) FROM Tracket_Master_Transaction WHERE TutorID = @TutorID AND CreatedDate >= DATEADD(day, -7, GETDATE()) AND IsDeleted = 0) AS pending
                FOR JSON PATH, WITHOUT_ARRAY_WRAPPER
            )) AS summary,

            -- Revenue by Course
            JSON_QUERY((
                SELECT 
                    CourseName AS title,
                    SUM(Amount) AS amount,
                    CAST(ROUND(SUM(Amount) * 100.0 / ISNULL(NULLIF((SELECT SUM(Amount) FROM Tracket_Master_Transaction WHERE TutorID = @TutorID), 0), 1), 0) AS INT) AS pct
                FROM Tracket_Master_Transaction
                WHERE TutorID = @TutorID
                GROUP BY CourseName
                FOR JSON PATH
            )) AS revenueByCourse,

            -- Transactions
            JSON_QUERY((
                SELECT 
                    TxnCode AS id,
                    CASE 
                        WHEN DATEDIFF(hour, CreatedDate, GETDATE()) < 24 THEN CAST(DATEDIFF(hour, CreatedDate, GETDATE()) AS NVARCHAR(10)) + 'h ago'
                        ELSE CAST(DATEDIFF(day, CreatedDate, GETDATE()) AS NVARCHAR(10)) + 'd ago'
                    END AS [when],
                    CourseName AS course,
                    StudentName AS student,
                    Amount AS amount,
                    Fee AS fee,
                    NetAmount AS net
                FROM Tracket_Master_Transaction
                WHERE TutorID = @TutorID
                ORDER BY CreatedDate DESC
                FOR JSON PATH
            )) AS transactions,

            -- Recent Payouts
            JSON_QUERY((
                SELECT TOP 3
                    'PO-' + CAST(p.PayoutID AS NVARCHAR(20)) AS id,
                    CONVERT(VARCHAR(12), p.PayoutDate, 107) AS date,
                    p.Amount AS amount,
                    m.Label AS method,
                    p.Status AS status
                FROM Tracket_Master_Payout p
                LEFT JOIN Tracket_Master_PayoutMethod m ON p.MethodID = m.MethodID
                WHERE p.TutorID = @TutorID AND p.IsDeleted = 0
                ORDER BY p.PayoutDate DESC
                FOR JSON PATH
            )) AS recentPayouts
        FOR JSON PATH, WITHOUT_ARRAY_WRAPPER
    );

    SELECT 200 AS StatusCode, 'Success' AS Message, JSON_QUERY(@JsonResult) AS Data FOR JSON PATH, WITHOUT_ARRAY_WRAPPER;
END
GO
