-- Create FormTemplates table
CREATE TABLE FormTemplates (
    Id BIGINT IDENTITY(1,1) PRIMARY KEY,
    Name NVARCHAR(255) NOT NULL,
    SchemaJSON NVARCHAR(MAX) NOT NULL,
    CreatedAt DATETIME DEFAULT GETDATE(),
    UpdatedAt DATETIME DEFAULT GETDATE()
);
GO

-- Create SP to save template
CREATE PROCEDURE USP_SaveFormTemplate
    @Id BIGINT = 0,
    @Name NVARCHAR(255),
    @SchemaJSON NVARCHAR(MAX)
AS
BEGIN
    SET NOCOUNT ON;
    
    IF @Id = 0
    BEGIN
        INSERT INTO FormTemplates (Name, SchemaJSON, CreatedAt, UpdatedAt)
        VALUES (@Name, @SchemaJSON, GETDATE(), GETDATE());
        
        SELECT SCOPE_IDENTITY() AS NewId;
    END
    ELSE
    BEGIN
        UPDATE FormTemplates
        SET Name = @Name,
            SchemaJSON = @SchemaJSON,
            UpdatedAt = GETDATE()
        WHERE Id = @Id;
        
        SELECT @Id AS NewId;
    END
END
GO

-- Create SP to get all templates
CREATE PROCEDURE USP_GetFormTemplates
AS
BEGIN
    SET NOCOUNT ON;
    
    SELECT Id, Name, SchemaJSON, CreatedAt, UpdatedAt
    FROM FormTemplates
    ORDER BY UpdatedAt DESC;
END
GO
