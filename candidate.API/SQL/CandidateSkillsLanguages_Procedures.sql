-- Procedures for Skills
IF EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[USP_CandidateSkills_Add]') AND type in (N'P', N'PC'))
    DROP PROCEDURE [dbo].[USP_CandidateSkills_Add]
GO
CREATE PROCEDURE USP_CandidateSkills_Add
    @CandidateId INT, @SkillName NVARCHAR(100), @CreatedBy NVARCHAR(100) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    IF NOT EXISTS (SELECT 1 FROM Tracket_Master_CandidateSkills WHERE CandidateId = @CandidateId AND SkillName = @SkillName)
    BEGIN
        INSERT INTO Tracket_Master_CandidateSkills (CandidateId, SkillName, CreatedBy)
        VALUES (@CandidateId, @SkillName, @CreatedBy);
        SELECT 200 AS ResultStatus, 'Skill added successfully' AS ResultMessage;
    END
    ELSE
    BEGIN
        SELECT 400 AS ResultStatus, 'Skill already exists' AS ResultMessage;
    END
END
GO

IF EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[USP_CandidateSkills_Delete]') AND type in (N'P', N'PC'))
    DROP PROCEDURE [dbo].[USP_CandidateSkills_Delete]
GO
CREATE PROCEDURE USP_CandidateSkills_Delete
    @CandidateId INT, @SkillName NVARCHAR(100)
AS
BEGIN
    SET NOCOUNT ON;
    DELETE FROM Tracket_Master_CandidateSkills WHERE CandidateId = @CandidateId AND SkillName = @SkillName;
    SELECT 200 AS ResultStatus, 'Skill deleted successfully' AS ResultMessage;
END
GO

IF EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[USP_CandidateSkills_GetByCandidateId]') AND type in (N'P', N'PC'))
    DROP PROCEDURE [dbo].[USP_CandidateSkills_GetByCandidateId]
GO
CREATE PROCEDURE USP_CandidateSkills_GetByCandidateId
    @CandidateId INT
AS
BEGIN
    SET NOCOUNT ON;
    SELECT 200 AS ResultStatus, 'Success' AS ResultMessage;
    SELECT SkillName FROM Tracket_Master_CandidateSkills WHERE CandidateId = @CandidateId;
END
GO

-- Procedures for Languages
IF EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[USP_CandidateLanguages_Add]') AND type in (N'P', N'PC'))
    DROP PROCEDURE [dbo].[USP_CandidateLanguages_Add]
GO
CREATE PROCEDURE USP_CandidateLanguages_Add
    @CandidateId INT, @LanguageName NVARCHAR(100), @CreatedBy NVARCHAR(100) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    IF NOT EXISTS (SELECT 1 FROM Tracket_Master_CandidateLanguages WHERE CandidateId = @CandidateId AND LanguageName = @LanguageName)
    BEGIN
        INSERT INTO Tracket_Master_CandidateLanguages (CandidateId, LanguageName, CreatedBy)
        VALUES (@CandidateId, @LanguageName, @CreatedBy);
        SELECT 200 AS ResultStatus, 'Language added successfully' AS ResultMessage;
    END
    ELSE
    BEGIN
        SELECT 400 AS ResultStatus, 'Language already exists' AS ResultMessage;
    END
END
GO

IF EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[USP_CandidateLanguages_Delete]') AND type in (N'P', N'PC'))
    DROP PROCEDURE [dbo].[USP_CandidateLanguages_Delete]
GO
CREATE PROCEDURE USP_CandidateLanguages_Delete
    @CandidateId INT, @LanguageName NVARCHAR(100)
AS
BEGIN
    SET NOCOUNT ON;
    DELETE FROM Tracket_Master_CandidateLanguages WHERE CandidateId = @CandidateId AND LanguageName = @LanguageName;
    SELECT 200 AS ResultStatus, 'Language deleted successfully' AS ResultMessage;
END
GO

IF EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[USP_CandidateLanguages_GetByCandidateId]') AND type in (N'P', N'PC'))
    DROP PROCEDURE [dbo].[USP_CandidateLanguages_GetByCandidateId]
GO
CREATE PROCEDURE USP_CandidateLanguages_GetByCandidateId
    @CandidateId INT
AS
BEGIN
    SET NOCOUNT ON;
    SELECT 200 AS ResultStatus, 'Success' AS ResultMessage;
    SELECT LanguageName FROM Tracket_Master_CandidateLanguages WHERE CandidateId = @CandidateId;
END
GO
