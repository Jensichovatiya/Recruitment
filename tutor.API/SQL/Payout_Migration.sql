-- Create Table for Payout Methods
CREATE TABLE Tracket_Master_PayoutMethod (
    MethodID INT IDENTITY(1,1) PRIMARY KEY,
    MethodGUID UNIQUEIDENTIFIER DEFAULT NEWID(),
    TutorID INT NOT NULL,
    Type NVARCHAR(20) NOT NULL, -- 'upi', 'bank'
    Label NVARCHAR(100) NOT NULL, -- 'UPI · jane@oksbi', 'HDFC Bank ****8821'
    Detail NVARCHAR(200) NOT NULL, -- 'Instant settlement', 'IFSC HDFC0001234 · 2-day settlement'
    IsDefault BIT DEFAULT 0,
    SettlementDays INT DEFAULT 0,
    IsActive BIT DEFAULT 1,
    IsDeleted BIT DEFAULT 0,
    CreatedBy NVARCHAR(100),
    CreatedDate DATETIME DEFAULT GETDATE(),
    UpdatedBy NVARCHAR(100),
    UpdatedDate DATETIME DEFAULT GETDATE()
);

-- Create Table for Payouts
CREATE TABLE Tracket_Master_Payout (
    PayoutID INT IDENTITY(1,1) PRIMARY KEY,
    PayoutGUID UNIQUEIDENTIFIER DEFAULT NEWID(),
    TutorID INT NOT NULL,
    PayoutDate DATETIME NOT NULL,
    PeriodStart DATETIME NOT NULL,
    PeriodEnd DATETIME NOT NULL,
    Amount DECIMAL(18,2) NOT NULL,
    MethodID INT NOT NULL,
    Status NVARCHAR(20) NOT NULL, -- 'paid', 'processing', 'scheduled', 'failed'
    TxnCount INT DEFAULT 0,
    GrossSales DECIMAL(18,2) DEFAULT 0,
    PlatformFee DECIMAL(18,2) DEFAULT 0,
    TdsWithheld DECIMAL(18,2) DEFAULT 0,
    FailureReason NVARCHAR(500),
    IsActive BIT DEFAULT 1,
    IsDeleted BIT DEFAULT 0,
    CreatedBy NVARCHAR(100),
    CreatedDate DATETIME DEFAULT GETDATE(),
    UpdatedBy NVARCHAR(100),
    UpdatedDate DATETIME DEFAULT GETDATE()
);
GO

-- Seed Payout Methods
INSERT INTO Tracket_Master_PayoutMethod (TutorID, Type, Label, Detail, IsDefault, SettlementDays, CreatedBy)
VALUES 
(1, 'upi', 'UPI · jane@oksbi', 'Instant settlement', 1, 0, 'Seed'),
(1, 'bank', 'HDFC Bank ****8821', 'IFSC HDFC0001234 · 2-day settlement', 0, 2, 'Seed');

-- Seed Payouts
INSERT INTO Tracket_Master_Payout (TutorID, PayoutDate, PeriodStart, PeriodEnd, Amount, MethodID, Status, TxnCount, GrossSales, PlatformFee, TdsWithheld, CreatedBy)
VALUES 
(1, '2026-04-28', '2026-04-01', '2026-04-30', 64200, 1, 'paid', 47, 91714, 27514, 642, 'Seed'),
(1, '2026-03-28', '2026-03-01', '2026-03-31', 58400, 2, 'paid', 42, 83428, 25028, 584, 'Seed'),
(1, '2026-02-28', '2026-02-01', '2026-02-28', 49100, 2, 'paid', 36, 70143, 21043, 491, 'Seed'),
(1, '2026-01-28', '2026-01-01', '2026-01-31', 41800, 2, 'paid', 31, 59714, 17914, 418, 'Seed'),
(1, '2026-05-09', '2026-05-01', '2026-05-31', 16240, 1, 'processing', 11, 23200, 6960, 162, 'Seed'),
(1, '2026-05-28', '2026-05-01', '2026-05-31', 0, 1, 'scheduled', 0, 0, 0, 0, 'Seed');

-- Failed payout
INSERT INTO Tracket_Master_Payout (TutorID, PayoutDate, PeriodStart, PeriodEnd, Amount, MethodID, Status, TxnCount, GrossSales, PlatformFee, TdsWithheld, FailureReason, CreatedBy)
VALUES 
(1, '2025-12-28', '2025-12-01', '2025-12-31', 38900, 2, 'failed', 28, 55571, 16671, 389, 'Bank account closed — please update payout method', 'Seed');
GO

-- Create SP
CREATE OR ALTER PROCEDURE USP_Payout_GetAll
    @TutorID INT
AS
BEGIN
    SET NOCOUNT ON;

    -- Result Set 1: Summary Stats
    SELECT 
        (SELECT ISNULL(SUM(Amount), 0) FROM Tracket_Master_Payout WHERE TutorID = @TutorID AND Status = 'paid' AND IsDeleted = 0) AS PaidTotal,
        (SELECT ISNULL(SUM(Amount), 0) FROM Tracket_Master_Payout WHERE TutorID = @TutorID AND Status = 'processing' AND IsDeleted = 0) AS ProcessingTotal,
        (SELECT TOP 1 PayoutDate FROM Tracket_Master_Payout WHERE TutorID = @TutorID AND Status = 'scheduled' AND IsDeleted = 0 ORDER BY PayoutDate ASC) AS NextScheduledDate,
        100000 - ISNULL((SELECT SUM(Amount) FROM Tracket_Master_Payout WHERE TutorID = @TutorID AND IsDeleted = 0), 0) AS AvailableBalance
    ;

    -- Result Set 2: Payouts List
    SELECT 
        'PO-' + CAST(p.PayoutID AS NVARCHAR(20)) AS id,
        CONVERT(VARCHAR(10), p.PayoutDate, 120) AS date,
        CONVERT(VARCHAR(10), p.PeriodStart, 120) AS periodStart,
        CONVERT(VARCHAR(10), p.PeriodEnd, 120) AS periodEnd,
        p.Amount AS amount,
        'm' + CAST(p.MethodID AS NVARCHAR(20)) AS methodId,
        m.Label AS methodLabel,
        p.Status AS status,
        p.TxnCount AS txnCount,
        p.GrossSales AS grossSales,
        p.PlatformFee AS platformFee,
        p.TdsWithheld AS tdsWithheld,
        p.FailureReason AS failureReason
    FROM Tracket_Master_Payout p
    LEFT JOIN Tracket_Master_PayoutMethod m ON p.MethodID = m.MethodID
    WHERE p.TutorID = @TutorID AND p.IsDeleted = 0
    ORDER BY p.PayoutDate DESC;

    -- Result Set 3: Payout Methods
    SELECT 
        'm' + CAST(MethodID AS NVARCHAR(20)) AS id,
        Type AS type,
        Label AS label,
        Detail AS detail,
        IsDefault AS isDefault,
        SettlementDays AS settlementDays
    FROM Tracket_Master_PayoutMethod
    WHERE TutorID = @TutorID AND IsDeleted = 0;
END
GO

-- Create SP for Upsert Payout Method
CREATE OR ALTER PROCEDURE USP_PayoutMethod_Upsert
    @JsonData NVARCHAR(MAX)
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @MethodID INT, @TutorID INT, @Type NVARCHAR(20), @Label NVARCHAR(100), @Detail NVARCHAR(200), @IsDefault BIT, @SettlementDays INT;

    SELECT 
        @MethodID = COALESCE(JSON_VALUE(@JsonData, '$.methodId'), JSON_VALUE(@JsonData, '$.MethodID')),
        @TutorID = COALESCE(JSON_VALUE(@JsonData, '$.tutorId'), JSON_VALUE(@JsonData, '$.TutorID')),
        @Type = COALESCE(JSON_VALUE(@JsonData, '$.type'), JSON_VALUE(@JsonData, '$.Type')),
        @Label = COALESCE(JSON_VALUE(@JsonData, '$.label'), JSON_VALUE(@JsonData, '$.Label')),
        @Detail = COALESCE(JSON_VALUE(@JsonData, '$.detail'), JSON_VALUE(@JsonData, '$.Detail')),
        @IsDefault = ISNULL(COALESCE(JSON_VALUE(@JsonData, '$.isDefault'), JSON_VALUE(@JsonData, '$.IsDefault')), 0),
        @SettlementDays = ISNULL(COALESCE(JSON_VALUE(@JsonData, '$.settlementDays'), JSON_VALUE(@JsonData, '$.SettlementDays')), 0);

    -- If making default, unset other defaults for this tutor
    IF @IsDefault = 1
    BEGIN
        UPDATE Tracket_Master_PayoutMethod 
        SET IsDefault = 0 
        WHERE TutorID = @TutorID;
    END

    IF @MethodID IS NULL OR @MethodID = 0
    BEGIN
        INSERT INTO Tracket_Master_PayoutMethod (TutorID, Type, Label, Detail, IsDefault, SettlementDays, CreatedBy)
        VALUES (@TutorID, @Type, @Label, @Detail, @IsDefault, @SettlementDays, 'API');
        
        SET @MethodID = SCOPE_IDENTITY();
        
        SELECT 200 AS StatusCode, 'Payout method added successfully' AS Message, @MethodID AS Data FOR JSON PATH, WITHOUT_ARRAY_WRAPPER;
    END
    ELSE
    BEGIN
        UPDATE Tracket_Master_PayoutMethod
        SET Type = @Type,
            Label = @Label,
            Detail = @Detail,
            IsDefault = @IsDefault,
            SettlementDays = @SettlementDays,
            UpdatedDate = GETDATE()
        WHERE MethodID = @MethodID AND TutorID = @TutorID;

        SELECT 200 AS StatusCode, 'Payout method updated successfully' AS Message, @MethodID AS Data FOR JSON PATH, WITHOUT_ARRAY_WRAPPER;
    END
END
GO

-- Create SP for Delete Payout Method
CREATE OR ALTER PROCEDURE USP_PayoutMethod_Delete
    @MethodID INT,
    @TutorID INT
AS
BEGIN
    SET NOCOUNT ON;

    UPDATE Tracket_Master_PayoutMethod
    SET IsDeleted = 1,
        UpdatedDate = GETDATE()
    WHERE MethodID = @MethodID AND TutorID = @TutorID;

    SELECT 200 AS StatusCode, 'Payout method deleted successfully' AS Message, @MethodID AS Data FOR JSON PATH, WITHOUT_ARRAY_WRAPPER;
END
GO

-- Create SP for Get Payout By ID
CREATE OR ALTER PROCEDURE USP_Payout_GetById
    @PayoutID INT
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @JsonResult NVARCHAR(MAX);

    SET @JsonResult = (
        SELECT 
            'PO-' + CAST(p.PayoutID AS NVARCHAR(20)) AS id,
            CONVERT(VARCHAR(10), p.PayoutDate, 120) AS date,
            CONVERT(VARCHAR(10), p.PeriodStart, 120) AS periodStart,
            CONVERT(VARCHAR(10), p.PeriodEnd, 120) AS periodEnd,
            p.Amount AS amount,
            'm' + CAST(p.MethodID AS NVARCHAR(20)) AS methodId,
            m.Label AS methodLabel,
            p.Status AS status,
            p.TxnCount AS txnCount,
            p.GrossSales AS grossSales,
            p.PlatformFee AS platformFee,
            p.TdsWithheld AS tdsWithheld,
            p.FailureReason AS failureReason
        FROM Tracket_Master_Payout p
        LEFT JOIN Tracket_Master_PayoutMethod m ON p.MethodID = m.MethodID
        WHERE p.PayoutID = @PayoutID AND p.IsDeleted = 0
        FOR JSON PATH, WITHOUT_ARRAY_WRAPPER
    );

    IF @JsonResult IS NULL
    BEGIN
        SELECT 404 AS StatusCode, 'Payout not found' AS Message FOR JSON PATH, WITHOUT_ARRAY_WRAPPER;
    END
    ELSE
    BEGIN
        SELECT 200 AS StatusCode, 'Success' AS Message, JSON_QUERY(@JsonResult) AS Data FOR JSON PATH, WITHOUT_ARRAY_WRAPPER;
    END
END
GO

-- Create SP for Create Payout (Withdraw)
CREATE OR ALTER PROCEDURE USP_Payout_Create
    @JsonData NVARCHAR(MAX)
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @TutorID INT, @Amount DECIMAL(18,2), @MethodID INT, @TdsWithheld DECIMAL(18,2);

    SELECT 
        @TutorID = COALESCE(JSON_VALUE(@JsonData, '$.tutorId'), JSON_VALUE(@JsonData, '$.TutorID')),
        @Amount = COALESCE(JSON_VALUE(@JsonData, '$.amount'), JSON_VALUE(@JsonData, '$.Amount')),
        @MethodID = COALESCE(JSON_VALUE(@JsonData, '$.methodId'), JSON_VALUE(@JsonData, '$.MethodID')),
        @TdsWithheld = COALESCE(JSON_VALUE(@JsonData, '$.tdsWithheld'), JSON_VALUE(@JsonData, '$.TdsWithheld'));

    -- Insert into Tracket_Master_Payout
    INSERT INTO Tracket_Master_Payout (TutorID, PayoutDate, PeriodStart, PeriodEnd, Amount, MethodID, Status, TxnCount, GrossSales, PlatformFee, TdsWithheld, CreatedBy)
    VALUES (
        @TutorID, 
        GETDATE(), 
        DATEADD(month, DATEDIFF(month, 0, GETDATE()), 0), -- Start of current month
        GETDATE(), -- End is today
        @Amount, 
        @MethodID, 
        'processing', -- New withdrawals are processing
        0, -- TxnCount
        @Amount, -- GrossSales
        0, -- PlatformFee
        @TdsWithheld, 
        'API'
    );

    DECLARE @PayoutID INT = SCOPE_IDENTITY();

    SELECT 200 AS StatusCode, 'Withdrawal request created successfully' AS Message, @PayoutID AS Data FOR JSON PATH, WITHOUT_ARRAY_WRAPPER;
END
GO
