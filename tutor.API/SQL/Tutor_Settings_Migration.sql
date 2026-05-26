-- =============================================
-- Tutor Settings Database Table and SPs
-- =============================================

IF NOT EXISTS (SELECT 1 FROM sys.tables WHERE name = 'Tracket_Master_TutorSettings')
BEGIN
    CREATE TABLE Tracket_Master_TutorSettings (
        TutorID INT PRIMARY KEY,
        TwoFa NVARCHAR(20) DEFAULT 'app',
        LegalName NVARCHAR(200) NULL,
        PAN NVARCHAR(20) NULL,
        GSTIN NVARCHAR(20) NULL,
        State NVARCHAR(100) NULL,
        Address NVARCHAR(500) NULL,
        EmailPrefs NVARCHAR(MAX) NULL, -- JSON string for notification flags
        PushPrefs NVARCHAR(MAX) NULL,  -- JSON string
        SmsPrefs NVARCHAR(MAX) NULL,   -- JSON string
        Currency NVARCHAR(20) DEFAULT 'INR',
        DateFormat NVARCHAR(20) DEFAULT 'DD/MM/YYYY',
        EmailDigest NVARCHAR(20) DEFAULT 'realtime',
        CreatedDate DATETIME DEFAULT GETDATE(),
        UpdatedDate DATETIME DEFAULT GETDATE()
    );
END
GO

-- Seed default settings for TutorID = 1 if not exists
IF NOT EXISTS (SELECT 1 FROM Tracket_Master_TutorSettings WHERE TutorID = 1)
BEGIN
    INSERT INTO Tracket_Master_TutorSettings (TutorID, TwoFa, LegalName, PAN, GSTIN, State, Address, EmailPrefs, PushPrefs, SmsPrefs, Currency, DateFormat, EmailDigest)
    VALUES (
        1,
        'app',
        'Rohan Kumar',
        'AABCT1234F',
        '27AABCT1234F1ZQ',
        'Maharashtra',
        'Mindspace, Malad West, Mumbai 400064',
        '{"newEnrollment":true,"newQuestion":true,"newReview":true,"payoutSent":true,"courseApproval":true,"marketing":false}',
        '{"newEnrollment":true,"newQuestion":true,"newReview":false,"payoutSent":true,"courseApproval":true,"marketing":false}',
        '{"newEnrollment":false,"newQuestion":false,"newReview":false,"payoutSent":true,"courseApproval":false,"marketing":false}',
        'INR',
        'DD/MM/YYYY',
        'realtime'
    );
END
GO

-- Stored Procedure: Get Tutor Settings
CREATE OR ALTER PROCEDURE USP_TutorSettings_GetByTutorId
    @TutorID INT
AS
BEGIN
    SET NOCOUNT ON;

    -- Ensure a settings row exists for the tutor
    IF NOT EXISTS (SELECT 1 FROM Tracket_Master_TutorSettings WHERE TutorID = @TutorID)
    BEGIN
        -- Get email/phone from TutorApplication to seed defaults
        DECLARE @Email NVARCHAR(200), @Phone NVARCHAR(50);
        SELECT @Email = Email, @Phone = Phone FROM Tracket_Master_TutorApplication WHERE TutorID = @TutorID;

        INSERT INTO Tracket_Master_TutorSettings (TutorID, LegalName, PAN, State, Address, EmailPrefs, PushPrefs, SmsPrefs)
        VALUES (
            @TutorID,
            COALESCE((SELECT FullName FROM Tracket_Master_TutorApplication WHERE TutorID = @TutorID), 'Tutor'),
            COALESCE((SELECT TaxID FROM Tracket_Master_TutorApplication WHERE TutorID = @TutorID), ''),
            'Maharashtra',
            'Mindspace, Mumbai 400064',
            '{"newEnrollment":true,"newQuestion":true,"newReview":true,"payoutSent":true,"courseApproval":true,"marketing":false}',
            '{"newEnrollment":true,"newQuestion":true,"newReview":false,"payoutSent":true,"courseApproval":true,"marketing":false}',
            '{"newEnrollment":false,"newQuestion":false,"newReview":false,"payoutSent":true,"courseApproval":false,"marketing":false}'
        );
    END

    -- Return JSON payload matching client structure
    DECLARE @JsonResult NVARCHAR(MAX);
    SET @JsonResult = (
        SELECT 
            t.TutorID AS tutorId,
            t.Email AS email,
            t.Phone AS phone,
            t.Timezone AS timezone,
            COALESCE(t.PrimaryLanguage, 'English') AS language,
            t.EmailVerified AS emailVerified,
            t.PhoneVerified AS phoneVerified,
            t.IdentityVerified AS identityVerified,
            t.ExpertVerified AS expertVerified,
            s.TwoFa AS twoFa,
            s.LegalName AS legalName,
            s.PAN AS pan,
            s.GSTIN AS gstin,
            s.State AS state,
            s.Address AS address,
            s.Currency AS currency,
            s.DateFormat AS dateFormat,
            s.EmailDigest AS emailDigest,
            JSON_QUERY(s.EmailPrefs) AS emailPrefs,
            JSON_QUERY(s.PushPrefs) AS pushPrefs,
            JSON_QUERY(s.SmsPrefs) AS smsPrefs
        FROM Tracket_Master_TutorApplication t
        JOIN Tracket_Master_TutorSettings s ON t.TutorID = s.TutorID
        WHERE t.TutorID = @TutorID
        FOR JSON PATH, WITHOUT_ARRAY_WRAPPER
    );

    IF @JsonResult IS NULL
    BEGIN
        SELECT 404 AS StatusCode, 'Tutor not found' AS Message, NULL AS Data FOR JSON PATH, WITHOUT_ARRAY_WRAPPER;
    END
    ELSE
    BEGIN
        SELECT 200 AS StatusCode, 'Success' AS Message, JSON_QUERY(@JsonResult) AS Data FOR JSON PATH, WITHOUT_ARRAY_WRAPPER;
    END
END
GO

-- Stored Procedure: Update Tutor Settings
CREATE OR ALTER PROCEDURE USP_TutorSettings_Update
    @JsonData NVARCHAR(MAX)
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @TutorID INT, 
            @Email NVARCHAR(200),
            @Phone NVARCHAR(50),
            @Timezone NVARCHAR(100),
            @Language NVARCHAR(100),
            @TwoFa NVARCHAR(20),
            @LegalName NVARCHAR(200),
            @PAN NVARCHAR(20),
            @GSTIN NVARCHAR(20),
            @State NVARCHAR(100),
            @Address NVARCHAR(500),
            @Currency NVARCHAR(20),
            @DateFormat NVARCHAR(20),
            @EmailDigest NVARCHAR(20),
            @EmailPrefs NVARCHAR(MAX),
            @PushPrefs NVARCHAR(MAX),
            @SmsPrefs NVARCHAR(MAX);

    SELECT 
        @TutorID = COALESCE(JSON_VALUE(@JsonData, '$.tutorId'), JSON_VALUE(@JsonData, '$.TutorID')),
        @Email = COALESCE(JSON_VALUE(@JsonData, '$.email'), JSON_VALUE(@JsonData, '$.Email')),
        @Phone = COALESCE(JSON_VALUE(@JsonData, '$.phone'), JSON_VALUE(@JsonData, '$.Phone')),
        @Timezone = COALESCE(JSON_VALUE(@JsonData, '$.timezone'), JSON_VALUE(@JsonData, '$.Timezone')),
        @Language = COALESCE(JSON_VALUE(@JsonData, '$.language'), JSON_VALUE(@JsonData, '$.Language')),
        @TwoFa = COALESCE(JSON_VALUE(@JsonData, '$.twoFa'), JSON_VALUE(@JsonData, '$.TwoFa')),
        @LegalName = COALESCE(JSON_VALUE(@JsonData, '$.legalName'), JSON_VALUE(@JsonData, '$.LegalName')),
        @PAN = COALESCE(JSON_VALUE(@JsonData, '$.pan'), JSON_VALUE(@JsonData, '$.PAN')),
        @GSTIN = COALESCE(JSON_VALUE(@JsonData, '$.gstin'), JSON_VALUE(@JsonData, '$.GSTIN')),
        @State = COALESCE(JSON_VALUE(@JsonData, '$.state'), JSON_VALUE(@JsonData, '$.State')),
        @Address = COALESCE(JSON_VALUE(@JsonData, '$.address'), JSON_VALUE(@JsonData, '$.Address')),
        @Currency = COALESCE(JSON_VALUE(@JsonData, '$.currency'), JSON_VALUE(@JsonData, '$.Currency')),
        @DateFormat = COALESCE(JSON_VALUE(@JsonData, '$.dateFormat'), JSON_VALUE(@JsonData, '$.DateFormat')),
        @EmailDigest = COALESCE(JSON_VALUE(@JsonData, '$.emailDigest'), JSON_VALUE(@JsonData, '$.EmailDigest')),
        @EmailPrefs = JSON_QUERY(@JsonData, '$.emailPrefs'),
        @PushPrefs = JSON_QUERY(@JsonData, '$.pushPrefs'),
        @SmsPrefs = JSON_QUERY(@JsonData, '$.smsPrefs');

    -- Update TutorApplication core fields
    UPDATE Tracket_Master_TutorApplication
    SET Email = COALESCE(@Email, Email),
        Phone = COALESCE(@Phone, Phone),
        Timezone = COALESCE(@Timezone, Timezone),
        PrimaryLanguage = COALESCE(@Language, PrimaryLanguage)
    WHERE TutorID = @TutorID;

    -- Update TutorSettings fields
    UPDATE Tracket_Master_TutorSettings
    SET TwoFa = COALESCE(@TwoFa, TwoFa),
        LegalName = COALESCE(@LegalName, LegalName),
        PAN = COALESCE(@PAN, PAN),
        GSTIN = COALESCE(@GSTIN, GSTIN),
        State = COALESCE(@State, State),
        Address = COALESCE(@Address, Address),
        Currency = COALESCE(@Currency, Currency),
        DateFormat = COALESCE(@DateFormat, DateFormat),
        EmailDigest = COALESCE(@EmailDigest, EmailDigest),
        EmailPrefs = COALESCE(@EmailPrefs, EmailPrefs),
        PushPrefs = COALESCE(@PushPrefs, PushPrefs),
        SmsPrefs = COALESCE(@SmsPrefs, SmsPrefs),
        UpdatedDate = GETDATE()
    WHERE TutorID = @TutorID;

    SELECT 200 AS StatusCode, 'Settings updated successfully' AS Message, @TutorID AS Data FOR JSON PATH, WITHOUT_ARRAY_WRAPPER;
END
GO
