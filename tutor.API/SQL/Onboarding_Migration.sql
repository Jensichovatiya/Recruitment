-- =============================================
-- Onboarding Migration (Tables & SP)
-- =============================================

-- Create Table for Onboarding Features
IF NOT EXISTS (SELECT 1 FROM sys.objects WHERE object_id = OBJECT_ID('Tracket_Onboarding_Features') AND type = 'U')
BEGIN
    CREATE TABLE Tracket_Onboarding_Features (
        FeatureID INT IDENTITY(1,1) PRIMARY KEY,
        Icon NVARCHAR(50) NOT NULL,
        Title NVARCHAR(100) NOT NULL,
        Description NVARCHAR(255) NOT NULL,
        SortOrder INT DEFAULT 0,
        IsDeleted BIT DEFAULT 0
    );

    -- Insert default data
    INSERT INTO Tracket_Onboarding_Features (Icon, Title, Description, SortOrder)
    VALUES 
    ('CircleDollarSign', 'Earn 70-90%', 'Industry leading revenue share', 1),
    ('Users', 'Reach millions', '2.4M+ candidates browse Tracket', 2),
    ('Globe', 'Global audience', '180+ countries served', 3),
    ('Sparkles', 'Premium tooling', 'Studio grade course builder. AI assisted', 4);
END
ELSE
BEGIN
    IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('Tracket_Onboarding_Features') AND name = 'IsDeleted')
    BEGIN
        ALTER TABLE Tracket_Onboarding_Features ADD IsDeleted BIT DEFAULT 0;
    END
END
GO

-- Create Table for Onboarding Config
IF NOT EXISTS (SELECT 1 FROM sys.objects WHERE object_id = OBJECT_ID('Tracket_Onboarding_Config') AND type = 'U')
BEGIN
    CREATE TABLE Tracket_Onboarding_Config (
        ConfigID INT IDENTITY(1,1) PRIMARY KEY,
        HeroTitle NVARCHAR(255) NOT NULL,
        HeroSubtitle NVARCHAR(MAX) NOT NULL,
        AvgCoursePrice DECIMAL(18,2) NOT NULL,
        TutorRevenueShare DECIMAL(18,2) NOT NULL,
        ReachMillions NVARCHAR(50) NOT NULL,
        GlobalAudience NVARCHAR(50) NOT NULL
    );

    -- Insert default data
    INSERT INTO Tracket_Onboarding_Config (HeroTitle, HeroSubtitle, AvgCoursePrice, TutorRevenueShare, ReachMillions, GlobalAudience)
    VALUES 
    ('Teach what you love. Earn more doing it.', 
     'Tracket helps experts turn knowledge into a thriving income — with the tools, audience, and payouts to make it happen.',
     1500, 70, '2.4M+', '180+');
END
GO

-- Create SP
CREATE OR ALTER PROCEDURE USP_Onboarding_GetContent
AS
BEGIN
    SET NOCOUNT ON;

    -- 1. Fetch Main Config & Calculate Live Tutor Counts
    SELECT 
        ConfigID, 
        HeroTitle, 
        HeroSubtitle, 
        AvgCoursePrice, 
        TutorRevenueShare,
        -- Fetching live count from your master table
        (SELECT COUNT(*) FROM Tracket_Master_TutorApplication WHERE IsActive = 1 AND IsDeleted = 0) AS ActiveTutors,
        ReachMillions, 
        GlobalAudience
    FROM Tracket_Onboarding_Config;

    -- 2. Fetch Active Feature Cards
    SELECT 
        FeatureID, 
        Icon, 
        Title, 
        Description, 
        SortOrder 
    FROM Tracket_Onboarding_Features 
    WHERE IsDeleted = 0 -- Filter out deleted records
    ORDER BY SortOrder ASC;
END
GO
