USE [Job Recruitment]
GO

ALTER PROCEDURE USP_SaveFormTemplate
    @Id BIGINT = 0,
    @Name NVARCHAR(255),
    @SchemaJSON NVARCHAR(MAX),
    @JobId BIGINT = 0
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
