-- =============================================
-- Promotion Migration (Table & SPs)
-- =============================================

-- Create Table
IF NOT EXISTS (SELECT 1 FROM sys.objects WHERE object_id = OBJECT_ID('Tracket_Master_Promotion') AND type = 'U')
BEGIN
    CREATE TABLE Tracket_Master_Promotion (
        PromotionID INT IDENTITY(1,1) PRIMARY KEY,
        PromotionGUID UNIQUEIDENTIFIER DEFAULT NEWID(),
        PromotionName NVARCHAR(100) NOT NULL,
        Description NVARCHAR(MAX) NULL,
        PromotionType NVARCHAR(50) NOT NULL, -- FlashSale, BundleDeal, Seasonal, NewStudent
        DiscountType NVARCHAR(20) NOT NULL, -- Percentage, Flat
        DiscountValue DECIMAL(18,2) NOT NULL,
        CourseIDs NVARCHAR(MAX) NULL, -- Comma separated IDs
        StartDate DATETIME NOT NULL,
        EndDate DATETIME NOT NULL,
        BannerColor NVARCHAR(50) NULL, -- red, purple, blue, green, etc.
        Views INT DEFAULT 0,
        Conversions INT DEFAULT 0,
        IsActive BIT DEFAULT 1,
        IsDeleted BIT DEFAULT 0,
        CreatedBy NVARCHAR(100) NULL,
        CreatedDate DATETIME DEFAULT GETDATE(),
        UpdatedBy NVARCHAR(100) NULL,
        UpdatedDate DATETIME NULL
    );
END
GO

-- Add column if not exists (for existing tables)
IF EXISTS (SELECT 1 FROM sys.objects WHERE object_id = OBJECT_ID('Tracket_Master_Promotion') AND type = 'U')
BEGIN
    IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('Tracket_Master_Promotion') AND name = 'PromotionGUID')
    BEGIN
        ALTER TABLE Tracket_Master_Promotion ADD PromotionGUID UNIQUEIDENTIFIER DEFAULT NEWID();
    END
    
    -- Rename Clicks to Conversions if it exists
    IF EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('Tracket_Master_Promotion') AND name = 'Clicks')
    BEGIN
        EXEC sp_rename 'Tracket_Master_Promotion.Clicks', 'Conversions', 'COLUMN';
    END

    -- Fix existing data inconsistencies
    UPDATE Tracket_Master_Promotion SET PromotionGUID = NEWID() WHERE PromotionGUID IS NULL;
    UPDATE Tracket_Master_Promotion SET PromotionType = 'FlashSale' WHERE PromotionType IN ('flash', 'Flash sale');
    UPDATE Tracket_Master_Promotion SET PromotionType = 'BundleDeal' WHERE PromotionType IN ('bundle', 'Bundle deal');
    UPDATE Tracket_Master_Promotion SET PromotionType = 'Seasonal' WHERE PromotionType = 'seasonal';
    UPDATE Tracket_Master_Promotion SET PromotionType = 'NewStudent' WHERE PromotionType IN ('new-student', 'New student');
    UPDATE Tracket_Master_Promotion SET DiscountType = 'Flat' WHERE DiscountType = 'Fixed';
    UPDATE Tracket_Master_Promotion SET DiscountType = 'Percentage' WHERE DiscountType = 'percent';
    UPDATE Tracket_Master_Promotion SET Views = 0 WHERE Views IS NULL;
    UPDATE Tracket_Master_Promotion SET Conversions = 0 WHERE Conversions IS NULL;
END
GO

-- Upsert SP
CREATE OR ALTER PROCEDURE USP_Promotion_Upsert
    @JsonData NVARCHAR(MAX)
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        -- Extract values from JSON
        DECLARE @PromotionID INT, @PromotionName NVARCHAR(100), @Description NVARCHAR(MAX),
                @PromotionType NVARCHAR(50), @DiscountType NVARCHAR(20), @DiscountValue DECIMAL(18,2),
                @CourseIDs NVARCHAR(MAX), @StartDate DATETIME, @EndDate DATETIME,
                @BannerColor NVARCHAR(50), @IsActive BIT, @User NVARCHAR(100),
                @Views INT, @Conversions INT;

        SELECT 
            @PromotionID = PromotionID,
            @PromotionName = PromotionName,
            @Description = Description,
            @PromotionType = PromotionType,
            @DiscountType = DiscountType,
            @DiscountValue = DiscountValue,
            @CourseIDs = CourseIDs,
            @StartDate = StartDate,
            @EndDate = EndDate,
            @BannerColor = BannerColor,
            @IsActive = IsActive,
            @User = [User],
            @Views = Views,
            @Conversions = Conversions
        FROM OPENJSON(@JsonData)
        WITH (
            PromotionID INT,
            PromotionName NVARCHAR(100),
            Description NVARCHAR(MAX),
            PromotionType NVARCHAR(50),
            DiscountType NVARCHAR(20),
            DiscountValue DECIMAL(18,2),
            CourseIDs NVARCHAR(MAX),
            StartDate DATETIME,
            EndDate DATETIME,
            BannerColor NVARCHAR(50),
            IsActive BIT,
            [User] NVARCHAR(100),
            Views INT,
            Conversions INT
        );

        IF @PromotionID = 0
        BEGIN
            INSERT INTO Tracket_Master_Promotion (
                PromotionName, Description, PromotionType, DiscountType, DiscountValue, CourseIDs,
                StartDate, EndDate, BannerColor, Views, Conversions,
                IsActive, IsDeleted, CreatedBy, CreatedDate
            )
            VALUES (
                @PromotionName, @Description, @PromotionType, @DiscountType, @DiscountValue, @CourseIDs,
                @StartDate, @EndDate, @BannerColor, ISNULL(@Views, 0), ISNULL(@Conversions, 0),
                @IsActive, 0, @User, GETDATE()
            );
            
            SELECT 200 AS ResultStatus, 'Promotion created successfully' AS ResultMessage, SCOPE_IDENTITY() AS PromotionID;
        END
        ELSE
        BEGIN
            UPDATE Tracket_Master_Promotion
            SET PromotionName = @PromotionName,
                Description = @Description,
                PromotionType = @PromotionType,
                DiscountType = @DiscountType,
                DiscountValue = @DiscountValue,
                CourseIDs = @CourseIDs,
                StartDate = @StartDate,
                EndDate = @EndDate,
                BannerColor = @BannerColor,
                IsActive = @IsActive,
                Views = ISNULL(@Views, Views),
                Conversions = ISNULL(@Conversions, Conversions),
                UpdatedBy = @User,
                UpdatedDate = GETDATE()
            WHERE PromotionID = @PromotionID AND IsDeleted = 0;
            
            SELECT 200 AS ResultStatus, 'Promotion updated successfully' AS ResultMessage, @PromotionID AS PromotionID;
        END
    END TRY
    BEGIN CATCH
        SELECT 500 AS ResultStatus, ERROR_MESSAGE() AS ResultMessage;
    END CATCH
END
GO

-- GetAll SP
CREATE OR ALTER PROCEDURE USP_Promotion_GetAll
AS
BEGIN
    SET NOCOUNT ON;
    SELECT 
        PromotionID, PromotionGUID, PromotionName, Description, PromotionType, DiscountType, DiscountValue, 
        CourseIDs, StartDate, EndDate, BannerColor, Views, Conversions, IsActive,
        CASE 
            WHEN EndDate < GETDATE() THEN 'Ended'
            WHEN StartDate > GETDATE() THEN 'Scheduled'
            WHEN IsActive = 1 THEN 'Live'
            ELSE 'Paused'
        END AS Status
    FROM Tracket_Master_Promotion 
    WHERE IsDeleted = 0
    ORDER BY CreatedDate DESC;
END
GO

-- GetById SP
CREATE OR ALTER PROCEDURE USP_Promotion_GetById
    @PromotionID INT
AS
BEGIN
    SET NOCOUNT ON;
    IF EXISTS (SELECT 1 FROM Tracket_Master_Promotion WHERE PromotionID = @PromotionID AND IsDeleted = 0)
    BEGIN
        SELECT 200 AS ResultStatus, 'Success' AS ResultMessage, * 
        FROM Tracket_Master_Promotion 
        WHERE PromotionID = @PromotionID AND IsDeleted = 0;
    END
    ELSE
    BEGIN
        SELECT 404 AS ResultStatus, 'Promotion not found' AS ResultMessage;
    END
END
GO

-- Delete SP
CREATE OR ALTER PROCEDURE USP_Promotion_Delete
    @PromotionID INT,
    @User NVARCHAR(100) = 'System'
AS
BEGIN
    SET NOCOUNT ON;
    IF EXISTS (SELECT 1 FROM Tracket_Master_Promotion WHERE PromotionID = @PromotionID AND IsDeleted = 0)
    BEGIN
        UPDATE Tracket_Master_Promotion 
        SET IsDeleted = 1, UpdatedBy = @User, UpdatedDate = GETDATE()
        WHERE PromotionID = @PromotionID;
        
        SELECT 200 AS ResultStatus, 'Promotion deleted successfully' AS ResultMessage;
    END
    ELSE
    BEGIN
        SELECT 404 AS ResultStatus, 'Promotion not found' AS ResultMessage;
    END
END
GO
