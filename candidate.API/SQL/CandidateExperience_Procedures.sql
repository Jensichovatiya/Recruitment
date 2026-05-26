-- Procedure to Add Experience
IF EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[USP_CandidateExperience_Add]') AND type in (N'P', N'PC'))
    DROP PROCEDURE [dbo].[USP_CandidateExperience_Add]
GO

CREATE PROCEDURE USP_CandidateExperience_Add
    @CandidateId INT,
    @Role NVARCHAR(100),
    @Company NVARCHAR(100),
    @FromDate NVARCHAR(50),
    @ToDate NVARCHAR(50) = NULL,
    @IsCurrent BIT = 0,
    @Description NVARCHAR(1000) = NULL,
    @CreatedBy NVARCHAR(100) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    INSERT INTO Tracket_Master_CandidateExperience (CandidateId, Role, Company, FromDate, ToDate, IsCurrent, Description, CreatedBy)
    VALUES (@CandidateId, @Role, @Company, @FromDate, @ToDate, @IsCurrent, @Description, @CreatedBy);

    SELECT 200 AS ResultStatus, 'Experience added successfully' AS ResultMessage;
END
GO

-- Procedure to Update Experience
IF EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[USP_CandidateExperience_Update]') AND type in (N'P', N'PC'))
    DROP PROCEDURE [dbo].[USP_CandidateExperience_Update]
GO

CREATE PROCEDURE USP_CandidateExperience_Update
    @ExperienceId INT,
    @Role NVARCHAR(100),
    @Company NVARCHAR(100),
    @FromDate NVARCHAR(50),
    @ToDate NVARCHAR(50) = NULL,
    @IsCurrent BIT = 0,
    @Description NVARCHAR(1000) = NULL,
    @UpdatedBy NVARCHAR(100) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    IF EXISTS (SELECT 1 FROM Tracket_Master_CandidateExperience WHERE ExperienceId = @ExperienceId)
    BEGIN
        UPDATE Tracket_Master_CandidateExperience
        SET 
            Role = @Role,
            Company = @Company,
            FromDate = @FromDate,
            ToDate = @ToDate,
            IsCurrent = @IsCurrent,
            Description = @Description,
            UpdatedBy = @UpdatedBy,
            UpdatedDate = GETDATE()
        WHERE ExperienceId = @ExperienceId;

        SELECT 200 AS ResultStatus, 'Experience updated successfully' AS ResultMessage;
    END
    ELSE
    BEGIN
        SELECT 400 AS ResultStatus, 'Experience not found' AS ResultMessage;
    END
END
GO

-- Procedure to Delete Experience
IF EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[USP_CandidateExperience_Delete]') AND type in (N'P', N'PC'))
    DROP PROCEDURE [dbo].[USP_CandidateExperience_Delete]
GO

CREATE PROCEDURE USP_CandidateExperience_Delete
    @ExperienceId INT,
    @UpdatedBy NVARCHAR(100) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    IF EXISTS (SELECT 1 FROM Tracket_Master_CandidateExperience WHERE ExperienceId = @ExperienceId)
    BEGIN
        UPDATE Tracket_Master_CandidateExperience
        SET 
            IsDeleted = 1,
            UpdatedBy = @UpdatedBy,
            UpdatedDate = GETDATE()
        WHERE ExperienceId = @ExperienceId;

        SELECT 200 AS ResultStatus, 'Experience deleted successfully' AS ResultMessage;
    END
    ELSE
    BEGIN
        SELECT 400 AS ResultStatus, 'Experience not found' AS ResultMessage;
    END
END
GO

-- Procedure to Get Experience by CandidateId
IF EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[USP_CandidateExperience_GetByCandidateId]') AND type in (N'P', N'PC'))
    DROP PROCEDURE [dbo].[USP_CandidateExperience_GetByCandidateId]
GO

CREATE PROCEDURE USP_CandidateExperience_GetByCandidateId
    @CandidateId INT
AS
BEGIN
    SET NOCOUNT ON;

    -- Table 0: Status
    SELECT 200 AS ResultStatus, 'Success' AS ResultMessage;

    -- Table 1: Data
    SELECT * FROM Tracket_Master_CandidateExperience 
    WHERE CandidateId = @CandidateId AND IsDeleted = 0;
END
GO

-- Procedure to Get Experience by Id
IF EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[USP_CandidateExperience_GetById]') AND type in (N'P', N'PC'))
    DROP PROCEDURE [dbo].[USP_CandidateExperience_GetById]
GO

CREATE PROCEDURE USP_CandidateExperience_GetById
    @ExperienceId INT
AS
BEGIN
    SET NOCOUNT ON;

    -- Table 0: Status
    SELECT 200 AS ResultStatus, 'Success' AS ResultMessage;

    -- Table 1: Data
    SELECT * FROM Tracket_Master_CandidateExperience 
    WHERE ExperienceId = @ExperienceId AND IsDeleted = 0;
END
GO
