-- Add columns to Tracket_Master_PayoutMethod
IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID(N'[dbo].[Tracket_Master_PayoutMethod]') AND name = 'AccountHolder')
BEGIN
    ALTER TABLE Tracket_Master_PayoutMethod ADD AccountHolder NVARCHAR(100);
END
GO

IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID(N'[dbo].[Tracket_Master_PayoutMethod]') AND name = 'BankName')
BEGIN
    ALTER TABLE Tracket_Master_PayoutMethod ADD BankName NVARCHAR(100);
END
GO

IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID(N'[dbo].[Tracket_Master_PayoutMethod]') AND name = 'AccountNumber')
BEGIN
    ALTER TABLE Tracket_Master_PayoutMethod ADD AccountNumber NVARCHAR(50);
END
GO

IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID(N'[dbo].[Tracket_Master_PayoutMethod]') AND name = 'IFSC')
BEGIN
    ALTER TABLE Tracket_Master_PayoutMethod ADD IFSC NVARCHAR(20);
END
GO

IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID(N'[dbo].[Tracket_Master_PayoutMethod]') AND name = 'UpiID')
BEGIN
    ALTER TABLE Tracket_Master_PayoutMethod ADD UpiID NVARCHAR(100);
END
GO

-- Update SP to handle new fields
CREATE OR ALTER PROCEDURE USP_PayoutMethod_Upsert
    @JsonData NVARCHAR(MAX)
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @MethodID INT, @TutorID INT, @Type NVARCHAR(20), @Label NVARCHAR(100), @Detail NVARCHAR(200), @IsDefault BIT, @SettlementDays INT;
    DECLARE @AccountHolder NVARCHAR(100), @BankName NVARCHAR(100), @AccountNumber NVARCHAR(50), @IFSC NVARCHAR(20), @UpiID NVARCHAR(100);

    SELECT 
        @MethodID = COALESCE(JSON_VALUE(@JsonData, '$.methodId'), JSON_VALUE(@JsonData, '$.MethodID')),
        @TutorID = COALESCE(JSON_VALUE(@JsonData, '$.tutorId'), JSON_VALUE(@JsonData, '$.TutorID')),
        @Type = COALESCE(JSON_VALUE(@JsonData, '$.type'), JSON_VALUE(@JsonData, '$.Type')),
        @Label = COALESCE(JSON_VALUE(@JsonData, '$.label'), JSON_VALUE(@JsonData, '$.Label')),
        @Detail = COALESCE(JSON_VALUE(@JsonData, '$.detail'), JSON_VALUE(@JsonData, '$.Detail')),
        @IsDefault = ISNULL(COALESCE(JSON_VALUE(@JsonData, '$.isDefault'), JSON_VALUE(@JsonData, '$.IsDefault')), 0),
        @SettlementDays = ISNULL(COALESCE(JSON_VALUE(@JsonData, '$.settlementDays'), JSON_VALUE(@JsonData, '$.SettlementDays')), 0),
        @AccountHolder = COALESCE(JSON_VALUE(@JsonData, '$.accountHolder'), JSON_VALUE(@JsonData, '$.AccountHolder')),
        @BankName = COALESCE(JSON_VALUE(@JsonData, '$.bankName'), JSON_VALUE(@JsonData, '$.BankName')),
        @AccountNumber = COALESCE(JSON_VALUE(@JsonData, '$.accountNumber'), JSON_VALUE(@JsonData, '$.AccountNumber')),
        @IFSC = COALESCE(JSON_VALUE(@JsonData, '$.ifsc'), JSON_VALUE(@JsonData, '$.IFSC')),
        @UpiID = COALESCE(JSON_VALUE(@JsonData, '$.upiId'), JSON_VALUE(@JsonData, '$.UpiID'));

    -- If making default, unset other defaults for this tutor
    IF @IsDefault = 1
    BEGIN
        UPDATE Tracket_Master_PayoutMethod 
        SET IsDefault = 0 
        WHERE TutorID = @TutorID;
    END

    IF @MethodID IS NULL OR @MethodID = 0
    BEGIN
        INSERT INTO Tracket_Master_PayoutMethod (TutorID, Type, Label, Detail, IsDefault, SettlementDays, AccountHolder, BankName, AccountNumber, IFSC, UpiID, CreatedBy)
        VALUES (@TutorID, @Type, @Label, @Detail, @IsDefault, @SettlementDays, @AccountHolder, @BankName, @AccountNumber, @IFSC, @UpiID, 'API');
        
        SET @MethodID = SCOPE_IDENTITY();
        
        SELECT 200 AS StatusCode, 'Payout method added successfully' AS Message, @MethodID AS Data FOR JSON PATH, WITHOUT_ARRAY_WRAPPER;
    END
    ELSE
    BEGIN
        UPDATE Tracket_Master_PayoutMethod
        SET 
            Type = @Type,
            Label = @Label,
            Detail = @Detail,
            IsDefault = @IsDefault,
            SettlementDays = @SettlementDays,
            AccountHolder = @AccountHolder,
            BankName = @BankName,
            AccountNumber = @AccountNumber,
            IFSC = @IFSC,
            UpiID = @UpiID,
            UpdatedBy = 'API',
            UpdatedDate = GETDATE()
        WHERE MethodID = @MethodID;

        SELECT 200 AS StatusCode, 'Payout method updated successfully' AS Message, @MethodID AS Data FOR JSON PATH, WITHOUT_ARRAY_WRAPPER;
    END
END
GO
