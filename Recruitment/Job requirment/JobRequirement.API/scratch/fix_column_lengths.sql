
-- Alter table columns to support large Base64 strings for Logo and Cover images
ALTER TABLE Tracket_Master_CareersSite ALTER COLUMN LogoUrl NVARCHAR(MAX);
ALTER TABLE Tracket_Master_CareersSite ALTER COLUMN CoverImageUrl NVARCHAR(MAX);
GO
