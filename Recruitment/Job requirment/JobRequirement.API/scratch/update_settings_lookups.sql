USE [Job Recruitment]
GO

-- 1. Insert Currency Lookups
IF NOT EXISTS (SELECT 1 FROM Tracket_Master_GeneralMaster WHERE Category = 'Currency')
BEGIN
    INSERT INTO Tracket_Master_GeneralMaster (Category, Code, Name, IsActive, IsDeleted, SortOrder, CreatedBy, CreatedDate)
    VALUES 
    ('Currency', 'usd', 'USD ($)', 1, 0, 1, 'Admin', GETDATE()),
    ('Currency', 'eur', 'EUR (€)', 1, 0, 2, 'Admin', GETDATE()),
    ('Currency', 'gbp', 'GBP (£)', 1, 0, 3, 'Admin', GETDATE()),
    ('Currency', 'inr', 'INR (₹)', 1, 0, 4, 'Admin', GETDATE());
END

-- 2. Insert DateFormat Lookups
IF NOT EXISTS (SELECT 1 FROM Tracket_Master_GeneralMaster WHERE Category = 'DateFormat')
BEGIN
    INSERT INTO Tracket_Master_GeneralMaster (Category, Code, Name, IsActive, IsDeleted, SortOrder, CreatedBy, CreatedDate)
    VALUES 
    ('DateFormat', 'dd-mm-yyyy', 'DD/MM/YYYY', 1, 0, 1, 'Admin', GETDATE()),
    ('DateFormat', 'mm-dd-yyyy', 'MM/DD/YYYY', 1, 0, 2, 'Admin', GETDATE()),
    ('DateFormat', 'yyyy-mm-dd', 'YYYY-MM-DD', 1, 0, 3, 'Admin', GETDATE());
END

-- 3. Update Timezone Codes to match UI values if they exist
UPDATE Tracket_Master_GeneralMaster SET Code = 'asia-kolkata' WHERE Category = 'Timezone' AND Name LIKE '%Kolkata%';
UPDATE Tracket_Master_GeneralMaster SET Code = 'asia-jakarta' WHERE Category = 'Timezone' AND Name LIKE '%Jakarta%';
UPDATE Tracket_Master_GeneralMaster SET Code = 'utc' WHERE Category = 'Timezone' AND Name LIKE '%UTC%';
UPDATE Tracket_Master_GeneralMaster SET Code = 'us-eastern' WHERE Category = 'Timezone' AND Name LIKE '%Eastern%';

-- 4. Update Industry Codes to match UI values (lowercase names)
UPDATE Tracket_Master_GeneralMaster SET Code = LOWER(Name) WHERE Category = 'Industry';

-- 5. Update SP to return Code as Id
GO
CREATE OR ALTER PROCEDURE [dbo].[usp_GetLookupsByCategory]
    @Category NVARCHAR(100)
AS
BEGIN
    SET NOCOUNT ON;

    SELECT 
        COALESCE(Code, CAST(Id AS NVARCHAR(100))) AS Id,
        Name
    FROM Tracket_Master_GeneralMaster
    WHERE Category = @Category
      AND IsActive = 1
      AND ISNULL(IsDeleted, 0) = 0
    ORDER BY SortOrder ASC, Name ASC;
END
GO
